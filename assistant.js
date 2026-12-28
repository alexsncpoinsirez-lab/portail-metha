/* =====================================================================
   MODULE « ASSISTANT MAINTENANCE » — questions écrites ou dictées sur
   le carnet d'interventions, réponse de l'IA (Claude) lue à voix haute
   au besoin, avec les interventions citées. Nécessite le réseau.
   La clé API reste sur le serveur du site (jamais sur le téléphone).
   ===================================================================== */
(function () {
  'use strict';
  var PM = window.PM, el = PM.el;
  var SUGGESTIONS = [
    'Quelles sont les 5 dernières interventions ?',
    'Tous les combien d’heures change-t-on le stator du Premix 2 ?',
    'Qu’a-t-on déjà fait sur le séparateur ?',
    'Trouve-moi le schéma électrique de la Rotte',
    'Combien de stators Wangen reste-t-il en stock ?'
  ];
  var Reco = window.SpeechRecognition || window.webkitSpeechRecognition;

  /* ---------- Écoute patiente (28/12/2026) ----------
     Le micro attend la fin de la phrase (2,5 s sans parler) au lieu de couper au premier blanc ;
     si Chrome coupe trop tôt, l'écoute repart toute seule et le texte s'ajoute. */
  var SILENCE_MS = 2500, ATTENTE_DEBUT_MS = 8000;
  function ecoutePatiente(o) {
    var R = window.SpeechRecognition || window.webkitSpeechRecognition;
    var acquis = '', courant = '', voulu = false, derniere = 0, debut = Date.now(), minut = null, reco = null, fini = false, erreur = '';
    function texte() { return (acquis + ' ' + courant).replace(/\s+/g, ' ').trim(); }
    // Chrome Android répète parfois les morceaux déjà reconnus : on garde la version la plus longue
    function fusion(results) {
      var l = [];
      for (var i = 0; i < results.length; i++) {
        var t = String(results[i][0].transcript || '').trim(), d = l[l.length - 1];
        if (!t) continue;
        if (d && t.indexOf(d) === 0) l[l.length - 1] = t;
        else if (!(d && d.indexOf(t) === 0)) l.push(t);
      }
      return l.join(' ');
    }
    function minuterie() { clearTimeout(minut); minut = setTimeout(function () { voulu = true; try { if (reco) reco.stop(); } catch (e) {} }, SILENCE_MS); }
    function demarrer() {
      reco = new R(); reco.lang = 'fr-FR'; reco.interimResults = true; reco.continuous = true;
      reco.onresult = function (e) { courant = fusion(e.results); derniere = Date.now(); minuterie(); if (o.onTexte) o.onTexte(texte()); };
      reco.onerror = function (e) { erreur = e.error || ''; if (/not-allowed|service-not-allowed|network|aborted|audio-capture/.test(erreur)) voulu = true; };
      reco.onend = function () {
        reco = null; acquis = texte(); courant = '';
        var t = Date.now();
        var encore = !voulu && !fini && (acquis ? t - derniere < SILENCE_MS : t - debut < ATTENTE_DEBUT_MS);
        if (encore && (!o.actif || o.actif())) { try { demarrer(); return; } catch (e) {} }
        clearTimeout(minut);
        if (fini) return;
        fini = true;
        if (o.onFin) o.onFin(acquis, erreur);
      };
      reco.start();
    }
    demarrer();
    return {
      stop: function () { voulu = true; clearTimeout(minut); try { if (reco) reco.stop(); else if (!fini) { fini = true; if (o.onFin) o.onFin(texte(), ''); } } catch (e) {} },
      annuler: function () { fini = true; voulu = true; clearTimeout(minut); try { if (reco) reco.abort(); } catch (e) {} }
    };
  }


  function fmtDate(s) { var d = s ? new Date(s) : null; return d && !isNaN(d) ? d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : String(s || '—'); }
  function fmtNb(v) { var n = PM.nombre(v); return n === null || isNaN(n) ? String(v || '') : Math.round(n).toLocaleString('fr-FR'); }

  window.MODULES.assistant = {
    afficher: function (vue, ctx) {
      var CLE_CONV = 'assistant_conv_' + ctx.site.id;          // ancienne conversation unique (avant le 19/12)
      var CLE_SESS = 'assistant_sessions_' + ctx.site.id;      // 19/12 : une conversation par ouverture, anciennes listées à gauche
      var sessions = [];                                        // [{ id, debut, conv }] la plus récente en premier
      function nouvelleSession() { return { id: PM.uid(), debut: new Date().toISOString(), conv: [] }; }
      var courante = nouvelleSession();
      var conv = courante.conv; // { q, r, refs, erreur, enCours }
      var defiler = false;      // descendre vers la dernière réponse (seulement après une question, jamais à l'ouverture)
      var histoOuvert = PM.Prefs.get('assistant_histo_ouvert', false);
      var tous = PM.Prefs.get('assistant_tous_' + ctx.site.id, false);
      var parler = PM.Prefs.get('assistant_voix', false);
      var enCours = false;
      // Mode vocal « mains libres » (raccourci Agent : #outil/assistant-…/voix) : micro auto, réponses lues, réécoute
      var mainsLibres = (ctx.params || [])[0] === 'voix';
      if (mainsLibres) { tous = true; parler = true; }
      var boucle = mainsLibres, etatVoix = mainsLibres ? 'ecoute' : '', recoML = null, ecran = location.hash;
      function actif() { return location.hash === ecran && document.body.contains(vue); }

      /* ---------- écran allumé pendant l'échange vocal (19/12/2026) ----------
         Le téléphone ne se met plus en veille pendant que l'agent écoute, réfléchit ou parle.
         Relâché quand on quitte l'agent, quand on dit « merci », ou après 2 min sans échange. */
      var verrouEcran = null, minuterieEcran = null;
      function garderEcran() {
        if (!mainsLibres || !('wakeLock' in navigator)) return;
        clearTimeout(minuterieEcran);
        minuterieEcran = setTimeout(lacherEcran, 120000);
        if (verrouEcran || document.hidden) return;
        navigator.wakeLock.request('screen').then(function (v) {
          verrouEcran = v;
          v.addEventListener('release', function () { verrouEcran = null; });
        })['catch'](function () {});
      }
      function lacherEcran() {
        clearTimeout(minuterieEcran);
        if (verrouEcran) { try { verrouEcran.release(); } catch (e) {} verrouEcran = null; }
      }
      if (mainsLibres) {
        window.__asEcran && document.removeEventListener('visibilitychange', window.__asEcran);
        window.__asEcran = function () { if (!actif()) { lacherEcran(); return; } if (!document.hidden && etatVoix && etatVoix !== 'pause') garderEcran(); };
        document.addEventListener('visibilitychange', window.__asEcran);
        window.addEventListener('hashchange', function quitter() { if (!actif()) { lacherEcran(); window.removeEventListener('hashchange', quitter); } });
      }

      Promise.all([PM.DB.get(CLE_SESS), PM.DB.get(CLE_CONV)]).then(function (r) {
        sessions = Array.isArray(r[0]) ? r[0] : [];
        // reprise de l'ancienne conversation unique : elle devient la première de l'historique
        if (!sessions.length && Array.isArray(r[1]) && r[1].length) {
          var anc = r[1].filter(function (x) { return !x.enCours; });
          sessions.push({ id: PM.uid(), debut: (anc[0] && anc[0].date) || new Date().toISOString(), conv: anc });
          PM.DB.set(CLE_SESS, sessions);
        }
        afficher();
        window.scrollTo(0, 0);
        if (mainsLibres) setTimeout(function () { if (actif() && boucle) ecouterML(); }, 350);
      });

      function sauver() {
        if (!courante.conv.length) return;
        if (sessions.indexOf(courante) < 0) sessions.unshift(courante);
        courante.maj = new Date().toISOString();
        sessions = sessions.slice(0, 30);
        PM.DB.set(CLE_SESS, sessions.map(function (s) {
          return { id: s.id, debut: s.debut, maj: s.maj, conv: s.conv.filter(function (x) { return !x.enCours; }).slice(-20) };
        }));
      }
      function ouvrirSession(s) {
        if (enCours) return;
        try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
        courante = s || nouvelleSession(); conv = courante.conv;
        if (window.innerWidth < 700) histoOuvert = false;
        afficher(); window.scrollTo(0, 0);
      }
      function libelleSession(s) {
        var d = new Date(s.maj || s.debut), auj = new Date(), hier = new Date(Date.now() - 86400000);
        var j = d.toDateString() === auj.toDateString() ? 'Aujourd’hui' : d.toDateString() === hier.toDateString() ? 'Hier' : d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
        return j + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      }

      function lireAVoixHaute(t, puis) {
        var fini = false;
        function suite() { if (!fini) { fini = true; if (etatVoix === 'parle') { etatVoix = ''; majVoix(); } if (puis) puis(); } }
        if (!('speechSynthesis' in window) || !t) { suite(); return; }
        try {
          speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(t.replace(/[#*_]/g, ''));
          u.lang = 'fr-FR'; u.rate = 1.05;
          u.onend = suite; u.onerror = suite;
          if (mainsLibres) { etatVoix = 'parle'; majVoix(); }
          speechSynthesis.speak(u);
          setTimeout(suite, Math.min(60000, 4000 + t.length * 90));   // sécurité si la voix ne signale pas sa fin
        } catch (e) { suite(); }
      }
      // lit (si la lecture est activée) puis, en mode vocal, réécoute
      function parlerPuisEcouter(t) {
        function relancer() { if (mainsLibres && boucle && actif()) ecouterML(); }
        if (parler) lireAVoixHaute(t, relancer); else relancer();
      }

      /* ---------- micro du mode vocal ---------- */
      function majVoix() {
        if (etatVoix && etatVoix !== 'pause') garderEcran();
        var z = vue.querySelector('.as-voix-etat'), m = vue.querySelector('.as-voix-micro');
        var txt = { ecoute: 'Je t’écoute…', reflexion: 'Je réfléchis…', parle: 'Je réponds…', pause: 'En pause : touche le micro pour parler' }[etatVoix] || 'Touche le micro pour parler';
        if (z) z.textContent = txt;
        if (m) m.className = 'as-voix-micro ' + (etatVoix || 'pause');
      }
      function ecouterML() {
        if (!Reco || recoML || enCours) return;
        try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
        try {
          recoML = ecoutePatiente({ actif: actif,
            onTexte: function (t) { var c = vue.querySelector('.as-champ'); if (c) c.value = t; },
            onFin: function (t, err) {
              recoML = null;
              if (!actif()) return;
              var c = vue.querySelector('.as-champ'); if (c) c.value = '';
              if (err === 'not-allowed' || err === 'service-not-allowed') PM.toast('Micro refusé : touche le micro pour l’autoriser');
              if (t) traiter(t);
              else { etatVoix = 'pause'; majVoix(); }   // rien entendu : on s'arrête (pas de micro ouvert sans fin)
            } });
          etatVoix = 'ecoute'; majVoix();
        } catch (err) { recoML = null; etatVoix = 'pause'; majVoix(); }
      }

      /* ---------- demandes d'écriture à confirmer (carnet, tâches) ---------- */
      var OUI = /^(oui|ouais|ok|okay|d'accord|d’accord|vas-y|vas y|valide|valider|confirme|confirmer|enregistre|c'est bon|c’est bon|parfait|exact|go)\b/i;
      var NON = /^(non|annule|annuler|laisse tomber|pas la peine|surtout pas)\b/i;
      var STOP = /^(merci|stop|c'est tout|c’est tout|terminé|au revoir|à plus|fin)\b/i;
      function enAttente() {
        for (var i = conv.length - 1; i >= 0; i--) {
          var x = conv[i];
          if (x.att && x.att.length && (!x.attEtat || x.attEtat === 'attente' || x.attEtat === 'erreur')) return x;
          if (x.r || x.erreur) return null;
        }
        return null;
      }
      // Dictée : la reconnaissance vocale entend souvent « route » pour « Rotte » (19/12/2026)
      function corrigerNoms(t) {
        return String(t || '')
          .replace(/\b(m[ée]t(h)?a|m[ée]tal|m[ée]thane?)\s+(de\s+)?la\s+(route|rote|rotte|roque|rot|rhotte)\b/gi, 'Métha de la Rotte')
          .replace(/\b(m[ée]tal|m[ée]ta)\s+laroque\b/gi, 'Métha de la Rotte')
          .replace(/(^|\s)(à|a|sur|de|pour)\s+la\s+(route|rote|roque|rhotte)(?=[\s.,;:!?]|$)/gi, function (m, d, p) { return d + p + ' la Rotte'; })
          .replace(/\b(la\s+)?(route|rote)\s+et\s+arraincourt\b/gi, 'la Rotte et Arraincourt')
          .replace(/\barraincourt\s+et\s+(la\s+)?(route|rote)\b/gi, 'Arraincourt et la Rotte')
        // « Arraincourt » entendu « un cours », « à rein court », « Arrancourt »… (28/12/2026) — « en cours » n'est jamais touché
        .replace(/(^|\s)(à|a|sur|de|pour|chez)\s+(un|1|rein|rain|rin|ran|rang|rhin)\s*-?\s*c(ou|o)urt?s?(?=[\s.,;:!?]|$)/gi, function (m, d, p) { return d + p + ' Arraincourt'; })
        .replace(/(^|\s)(h?a\s?r+\s?(ain|ein|in|an|en|rain|rein|rin|ran)|à\s?r(ain|ein|in|an))\s*-?\s*c(ou|o)urt?s?(?=[\s.,;:!?]|$)/gi, function (m, d) { return d + 'Arraincourt'; })
        .replace(/(^|\s)(un|1)\s+cours?\s+biogaz/gi, function (m, d) { return d + 'Arraincourt Biogaz'; })
        .replace(/\b(la\s+)?(route|rote|rotte)\s+et\s+(à\s+)?(un|1)\s+cours?\b/gi, 'la Rotte et Arraincourt')
        .replace(/(^|\s)(à\s+)?(un|1)\s+cours?\s+et\s+(la\s+)?(route|rote|rotte)\b/gi, function (m, d) { return d + 'Arraincourt et la Rotte'; });
      }
      function traiter(q) {
        q = corrigerNoms(String(q || '').trim()); if (!q) return;
        var x = enAttente(), court = q.split(/\s+/).length <= 6;
        if (x && court && OUI.test(q)) { confirmer(x, true); return; }
        if (x && court && NON.test(q)) { confirmer(x, false); return; }
        if (mainsLibres && STOP.test(q) && q.split(/\s+/).length <= 4) { boucle = false; etatVoix = 'pause'; afficher(); lireAVoixHaute('D’accord, à plus tard.', lacherEcran); return; }
        if (x) confirmer(x, false, true);   // autre demande : celle en attente est abandonnée
        poser(q);
      }
      function confirmer(x, oui, silencieux) {
        x.attEtat = 'envoi'; x.attMsg = ''; afficher();
        PM.Api.appeler(ctx.apiUrl, { action: 'assistant.confirmer', cle: ctx.cle, ids: x.att.map(function (a) { return a.id; }), oui: oui }, 60000).then(function (j) {
          if (!j || !j.ok) throw new Error((j && j.erreur) || 'Réponse vide du serveur');
          if (!oui) { x.attEtat = 'annule'; if (!silencieux) parlerPuisEcouter('D’accord, rien n’est enregistré.'); return; }
          var echecs = j.echecs || [];
          if ((j.erreurs || []).length) {
            x.att = x.att.filter(function (a) { return echecs.indexOf(a.id) >= 0; });
            x.attEtat = x.att.length ? 'erreur' : 'ok';
            x.attMsg = (j.faits.length ? '✓ Enregistré : ' + j.faits.length + '. ' : '') + '⚠ ' + j.erreurs.join(' / ');
            parlerPuisEcouter('Attention : ' + j.erreurs[0] + (x.att.length ? ' Dis oui pour réessayer.' : ''));
            return;
          }
          x.attEtat = 'ok';
          parlerPuisEcouter(j.faits.length > 1 ? 'C’est enregistré, les ' + j.faits.length + ' demandes.' : 'C’est enregistré.');
        })['catch'](function (e) {
          x.attEtat = 'erreur'; x.attMsg = (e && e.message) || 'Envoi impossible';
          if (!silencieux) parlerPuisEcouter('Je n’ai pas pu enregistrer. Dis oui pour réessayer.');
        }).then(function () { sauver(); afficher(); });
      }

      function afficher() {
        vue.innerHTML = '';
        var cadre = el('div', { class: 'as-cadre' + (histoOuvert ? ' histo-ouvert' : '') });
        vue.appendChild(cadre);
        // historique des conversations (à gauche, en petit)
        var histo = el('aside', { class: 'as-histo' }, [
          el('button', { type: 'button', class: 'as-histo-bascule', 'aria-label': 'Anciennes conversations', onclick: function () { histoOuvert = !histoOuvert; PM.Prefs.set('assistant_histo_ouvert', histoOuvert); afficher(); } }, [histoOuvert ? '‹' : '☰']),
          histoOuvert ? el('button', { type: 'button', class: 'as-histo-item nouvelle' + (!courante.conv.length ? ' active' : ''), onclick: function () { ouvrirSession(null); } }, ['＋ Nouvelle']) : null
        ].concat(histoOuvert ? sessions.map(function (s) {
          var q = (s.conv[0] && s.conv[0].q) || '…';
          return el('button', { type: 'button', class: 'as-histo-item' + (s === courante ? ' active' : ''), onclick: function () { ouvrirSession(s); } }, [
            el('small', {}, [libelleSession(s)]), el('span', {}, [q])]);
        }) : []));
        cadre.appendChild(histo);
        var racine = el('div', { class: 'assistant' });
        cadre.appendChild(racine);
        if (!ctx.apiUrl) {
          racine.appendChild(el('div', { class: 'bandeau', style: 'border-color:var(--attente)' }, [
            el('b', {}, ['Serveur non réglé. ']), el('span', { class: 'petit' }, ['Renseigne le serveur du site dans ']), el('a', { href: '#reglages' }, ['Réglages']), '.']));
        }
        // options
        var optTous = el('label', { class: 'as-option' }, [el('input', { type: 'checkbox', checked: tous ? 'checked' : null, onchange: function (e) { tous = e.target.checked; PM.Prefs.set('assistant_tous_' + ctx.site.id, tous); } }), ' Les deux sites']);
        var optVoix = 'speechSynthesis' in window ? el('label', { class: 'as-option' }, [el('input', { type: 'checkbox', checked: parler ? 'checked' : null, onchange: function (e) { parler = e.target.checked; PM.Prefs.set('assistant_voix', parler); if (!parler && window.speechSynthesis) speechSynthesis.cancel(); } }), ' Lire les réponses']) : null;
        if (!mainsLibres) racine.appendChild(el('div', { class: 'as-options' }, [optTous, optVoix,
          conv.length ? el('button', { type: 'button', class: 'as-lien', onclick: function () { ouvrirSession(null); } }, ['Nouvelle conversation']) : null]));

        if (mainsLibres) {
          racine.appendChild(el('div', { class: 'as-voix' }, [
            el('button', { type: 'button', class: 'as-voix-micro ' + (etatVoix || 'pause'), 'aria-label': 'Parler à l’agent', onclick: function () {
              if (recoML) { try { recoML.stop(); } catch (e) {} return; }
              boucle = true; ecouterML();
            } }, [PM.icone('micro', 40)]),
            el('div', { class: 'as-voix-etat' }, ['']),
            el('div', { class: 'petit' }, ['Parle normalement. Pour enregistrer, il relit et attend ton « oui ». Dis « merci » pour arrêter.'])
          ]));
        }

        var fil = el('div', { class: 'as-fil' });
        racine.appendChild(fil);
        if (!conv.length && !mainsLibres) {
          fil.appendChild(el('div', { class: 'as-accueil' }, [
            el('div', { class: 'as-titre' }, ['Pose ta question sur les interventions']),
            el('p', { class: 'petit' }, ['L’assistant répond à partir du carnet d’interventions' + (tous ? ' des deux sites' : ' de ' + ctx.site.nom) + ' et cite les interventions utilisées. Pour une panne, décris les symptômes : il rappelle ce qui a déjà été fait et propose des pistes.']),
            el('div', { class: 'as-suggestions' }, SUGGESTIONS.map(function (s) { return el('button', { type: 'button', class: 'zone-chip', onclick: function () { poser(s); } }, [s]); }))
          ]));
        }
        conv.forEach(function (x) {
          fil.appendChild(el('div', { class: 'as-bulle as-q' }, [x.q]));
          if (x.enCours) { fil.appendChild(el('div', { class: 'as-bulle as-r as-attente' }, [el('span', { class: 'as-points' }, ['●', '●', '●']), ' Je cherche (carnet, outils, documents)… jusqu’à 2 min'])); return; }
          if (x.erreur) { fil.appendChild(el('div', { class: 'as-bulle as-r as-erreur' }, ['⚠ ' + x.erreur, el('br'), el('button', { type: 'button', class: 'as-lien', onclick: function () { conv.splice(conv.indexOf(x), 1); poser(x.q); } }, ['Réessayer'])])); return; }
          var b = el('div', { class: 'as-bulle as-r' }, [el('div', { class: 'as-texte' }, [x.r])]);
          if (x.docs && x.docs.length) {
            b.appendChild(el('div', { class: 'as-docs' }, x.docs.map(function (d) {
              return el('a', { class: 'as-doc', href: d.lien, target: '_blank', rel: 'noopener' }, [(/^📁/.test(d.nom) ? '' : '📄 ') + d.nom]);
            })));
          }
          if (x.consult && x.consult.length) b.appendChild(el('div', { class: 'as-consult' }, ['Consulté : ' + x.consult.join(' · ')]));
          var actions = el('div', { class: 'as-actions' });
          if ('speechSynthesis' in window) actions.appendChild(el('button', { type: 'button', class: 'as-lien', onclick: function () { lireAVoixHaute(x.r); } }, ['🔊 Écouter']));
          if (x.refs && x.refs.length) {
            var det = el('details', { class: 'as-refs' }, [el('summary', {}, ['📒 ' + x.refs.length + (x.refs.length > 1 ? ' interventions citées' : ' intervention citée')])]);
            x.refs.forEach(function (l) {
              var bas = [l.par ? '👤 ' + l.par : '', l.heures !== '' && l.heures !== undefined && l.heures !== null ? '⏱ ' + fmtNb(l.heures) + ' h' : '', l.tonnage !== '' && l.tonnage !== undefined && l.tonnage !== null ? fmtNb(l.tonnage) + ' t' : ''].filter(Boolean).join(' · ');
              det.appendChild(el('div', { class: 'as-ref' }, [
                el('div', { class: 'as-ref-tete' }, [el('b', {}, [l.lieu || '—']), el('span', { class: 'petit' }, [fmtDate(l.date) + (tous && l.site ? ' · ' + l.site : '')])]),
                l.prob ? el('div', {}, ['⚠ ' + l.prob]) : null,
                l.interv ? el('div', {}, ['🔧 ' + l.interv]) : null,
                l.efficace ? el('div', { class: 'petit' }, ['Efficace : ' + l.efficace]) : null,
                bas ? el('div', { class: 'petit' }, [bas]) : null
              ]));
            });
            b.appendChild(det);
          }
          if (x.att && x.att.length) {
            var et = x.attEtat || 'attente';
            var carte = el('div', { class: 'as-confirmer ' + et }, [
              el('div', { class: 'as-conf-titre' }, [{ ok: '✓ Enregistré', annule: '✗ Annulé, rien n’est enregistré', envoi: 'Enregistrement…', erreur: '⚠ Pas encore enregistré', attente: 'À confirmer' }[et]])]
              .concat(x.att.map(function (a) { return el('div', { class: 'as-conf-ligne' }, [(a.genre === 'carnet' ? '📒 ' : '📋 ') + a.resume]); })));
            if (x.attMsg) carte.appendChild(el('div', { class: 'petit' }, [x.attMsg]));
            if (et === 'attente' || et === 'erreur') carte.appendChild(el('div', { class: 'as-conf-boutons' }, [
              el('button', { type: 'button', class: 'btn-principal', onclick: function () { confirmer(x, true); } }, ['✓ Enregistrer']),
              el('button', { type: 'button', class: 'as-lien', onclick: function () { confirmer(x, false); } }, ['Annuler'])]));
            b.appendChild(carte);
          }
          b.appendChild(actions);
          fil.appendChild(b);
        });

        // zone de saisie
        var champ = el('textarea', { rows: '2', class: 'as-champ', placeholder: 'Ta question… (ou touche 🎤)' });
        champ.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); envoyer(); } });
        function envoyer() { var q = champ.value.trim(); if (q) { champ.value = ''; traiter(q); } }
        var micro = null;
        if (Reco) {
          var r = null;
          micro = el('button', { type: 'button', class: 'as-micro', 'aria-label': 'Dicter la question' }, ['🎤']);
          micro.onclick = function () {
            if (r) { r.stop(); return; }
            try {
              r = new Reco(); r.lang = 'fr-FR'; r.interimResults = true; r.continuous = false;
              var base = champ.value.trim();
              r.onresult = function (e) {
                var t = Array.prototype.map.call(e.results, function (x) { return x[0].transcript; }).join(' ').trim();
                champ.value = (base ? base + ' ' : '') + t;
                if (e.results[e.results.length - 1].isFinal) { r.stop(); }
              };
              r.onerror = function (e) { if (e.error === 'not-allowed') PM.toast('Micro refusé : autorise-le dans le navigateur'); };
              r.onend = function () { r = null; micro.classList.remove('actif'); if (champ.value.trim() && champ.value.trim() !== base) envoyer(); };
              r.start(); micro.classList.add('actif');
            } catch (err) { r = null; PM.toast('Dictée indisponible : utilise le micro du clavier'); }
          };
        }
        var bouton = el('button', { type: 'button', class: 'as-envoyer', disabled: enCours ? 'disabled' : null, onclick: envoyer, 'aria-label': 'Envoyer' }, ['➤']);
        racine.appendChild(el('div', { class: 'as-saisie' }, [champ, micro, bouton]));
        var dernier = fil.lastElementChild;
        if (defiler && dernier && conv.length) { defiler = false; dernier.scrollIntoView({ block: 'start' }); }
        if (mainsLibres) majVoix();
      }

      function poser(q) {
        if (enCours) return;
        if (!ctx.apiUrl) { PM.toast('Serveur du site non réglé (Réglages)'); return; }
        if (!navigator.onLine) { PM.toast('Pas de réseau : l’assistant a besoin d’internet'); return; }
        if (window.speechSynthesis) speechSynthesis.cancel();
        var x = { q: q, enCours: true };
        var historique = conv.filter(function (c) { return c.r && !c.erreur; }).slice(-3).map(function (c) { return { q: c.q, r: c.r }; });
        x.date = new Date().toISOString();
        conv.push(x); enCours = true; defiler = true; if (mainsLibres) etatVoix = 'reflexion'; afficher();
        var agent = PM.Prefs.get('agent', '') || PM.Prefs.get('tp_moi', '');
        // mode vocal : si la réponse tarde, on le dit tout de suite (le silence paraît plus long)
        if (mainsLibres && parler) setTimeout(function () { if (x.enCours && actif()) lireAVoixHaute('Je regarde.'); }, 1500);
        var aLire = null;
        PM.Api.appeler(ctx.apiUrl, { action: 'assistant.question', cle: ctx.cle, question: q, historique: historique, tous: tous, agent: agent, voix: mainsLibres }, 180000).then(function (j) {
          if (!j || !j.ok) throw new Error((j && j.erreur) || 'Réponse vide du serveur');
          x.r = j.reponse; x.refs = j.references || []; x.consult = j.consultations || [];
          x.docs = (j.documents || []).filter(function (d) { return d && /^https:\/\/(drive|docs)\.google\.com\//.test(d.lien || ''); });
          x.att = (j.aConfirmer || []).filter(function (a) { return a && a.id; });
          if (x.att.length) x.attEtat = 'attente';
          aLire = x.r;
        })['catch'](function (e) {
          x.erreur = (PM.raison ? PM.raison(e) + ' — ' : '') + (e && e.message || 'erreur');
          if (/Action inconnue/.test(x.erreur)) x.erreur = 'Le serveur du site n’a pas encore l’assistant : coller le COMPLET à jour et faire une nouvelle version.';
          if (mainsLibres) aLire = 'Désolé, je n’ai pas pu répondre. ' + (e && e.message || '');
        }).then(function () {
          delete x.enCours; enCours = false; defiler = true; if (etatVoix === 'reflexion') etatVoix = ''; sauver(); afficher();
          if (aLire && (parler || mainsLibres)) parlerPuisEcouter(aLire);
        });
      }
    }
  };
})();
