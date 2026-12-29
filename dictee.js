/* =====================================================================
   MODULE « DICTÉE TÂCHE » (19/12/2026) — une phrase dite → tâches créées
   dans l'appli Trello Perso. Le micro démarre tout seul à l'ouverture ;
   à la fin de la phrase, l'envoi part sans toucher l'écran.
   Le serveur (Portail.gs, action « dictee ») fait comprendre la phrase par
   l'IA puis crée les tâches. La clé IA reste sur le serveur.
   Raccourci écran d'accueil : appui long sur l'icône du Portail → « Dictée ».
   ===================================================================== */
(function () {
  'use strict';
  var PM = window.PM, el = PM.el;
  var Reco = window.SpeechRecognition || window.webkitSpeechRecognition;

  /* ---------- Écoute (29/12/2026) : c'est TOI qui décides quand tu as fini ----------
     Le micro reste ouvert pendant les pauses. Pour envoyer : dire « c'est parti » à la fin,
     ou toucher le bouton ✓. Les réponses courtes (oui, non, merci…) partent seules après 1,2 s.
     Sécurité : arrêt après 25 s sans parole (8 s s'il n'y a rien du tout). */
  var SILENCE_COURT_MS = 1200, SILENCE_MAX_MS = 25000, ATTENTE_DEBUT_MS = 15000;
  var MOT_FIN = /[\s,.;!]*\bc\s*['’]?\s*est\s+parti[e]?s?[\s.!]*$/i;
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
    function arreter() { if (!voulu) { acquis = texte(); courant = ''; } voulu = true; clearTimeout(minut); try { if (reco) reco.stop(); } catch (e) {} }
    function minuterie(ms) { clearTimeout(minut); minut = setTimeout(arreter, ms); }
    function demarrer() {
      reco = new R(); reco.lang = 'fr-FR'; reco.interimResults = true; reco.continuous = true;
      reco.onresult = function (e) {
        if (voulu) return;
        courant = fusion(e.results); derniere = Date.now();
        var t = texte();
        if (MOT_FIN.test(t)) { acquis = t.replace(MOT_FIN, '').trim(); courant = ''; if (o.onTexte) o.onTexte(acquis); arreter(); return; }
        minuterie(o.court && o.court.test(t) ? SILENCE_COURT_MS : SILENCE_MAX_MS);
        if (o.onTexte) o.onTexte(t);
      };
      reco.onerror = function (e) { erreur = e.error || ''; if (/not-allowed|service-not-allowed|network|audio-capture/.test(erreur)) voulu = true; };
      reco.onend = function () {
        reco = null;
        if (!voulu) acquis = texte();
        courant = '';
        var t = Date.now();
        var encore = !voulu && !fini && (acquis ? t - derniere < SILENCE_MAX_MS : t - debut < ATTENTE_DEBUT_MS);
        if (encore && (!o.actif || o.actif())) { try { demarrer(); return; } catch (e) {} }
        clearTimeout(minut);
        if (fini) return;
        fini = true;
        if (o.onFin) o.onFin(acquis.replace(MOT_FIN, '').trim(), erreur);
      };
      reco.start();
    }
    demarrer();
    return {
      stop: function () { if (reco) { arreter(); } else if (!fini) { fini = true; clearTimeout(minut); if (o.onFin) o.onFin(texte(), ''); } },
      annuler: function () { fini = true; voulu = true; clearTimeout(minut); try { if (reco) reco.abort(); } catch (e) {} }
    };
  }

  var EXEMPLE = '« Tâche pour Mathieu et Lucas à la Rotte : vidanger le compresseur, pour vendredi, priorité rouge… c’est parti »';

  function fmtJour(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? m[3] + '/' + m[2] : ''; }
  function redimensionner(fichier, tailleMax, qualite) {
    return new Promise(function (ok, ko) {
      var lecteur = new FileReader();
      lecteur.onload = function (e) {
        var img = new Image();
        img.onload = function () {
          var r = Math.min(1, tailleMax / Math.max(img.width, img.height));
          var c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * r)); c.height = Math.max(1, Math.round(img.height * r));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          ok(c.toDataURL('image/jpeg', qualite || 0.82));
        };
        img.onerror = function () { ko(new Error('Image invalide.')); };
        img.src = e.target.result;
      };
      lecteur.onerror = function () { ko(new Error('Lecture impossible.')); };
      lecteur.readAsDataURL(fichier);
    });
  }
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function jourParle(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); if (!m) return '';
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return JOURS[d.getDay()] + ' ' + (+m[3] === 1 ? '1er' : +m[3]);
  }
  // Lit un texte à voix haute ; « puis » est appelé à la fin (ou tout de suite si la voix est coupée)
  function dire(texte, puis) {
    var fini = false;
    function suite() { if (!fini) { fini = true; if (puis) puis(); } }
    if (!PM.Prefs.get('dictee_voix', true) || !('speechSynthesis' in window) || !texte) { suite(); return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(texte);
      u.lang = 'fr-FR'; u.rate = 1.08;
      u.onend = suite; u.onerror = suite;
      speechSynthesis.speak(u);
      setTimeout(suite, 15000);   // sécurité si la voix ne signale pas sa fin
    } catch (e) { suite(); }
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
  function vibrer(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

  window.MODULES = window.MODULES || {};
  window.MODULES.dictee = {
    afficher: function (vue, ctx) {
      var etat = 'pret';          // pret | ecoute | envoi | fait | question | erreur
      var texte = '';             // phrase en cours
      var avant = '';             // dictée précédente quand l'IA a posé une question
      var resultat = null, message = '', reco = null, annule = false;
      var photos = {};            // tacheId → [{ data, etat: 'envoi' | 'ok' | 'erreur' }]
      var ecran = location.hash;

      function actif() { return location.hash === ecran && document.body.contains(vue); }

      function ecouter() {
        if (!Reco) { etat = 'erreur'; message = 'La dictée n’est pas disponible dans ce navigateur : écris la tâche ci-dessous.'; afficher(); return; }
        if (reco) return;
        try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
        texte = ''; etat = 'ecoute'; message = ''; afficher();
        try {
          reco = ecoutePatiente({ actif: actif,
            court: /^(oui|non|annule|merci)\b.{0,8}$/i,
            onTexte: function (t) { texte = t; var z = vue.querySelector('.dc-texte'); if (z) z.value = t; },
            onFin: function (t, err) {
              reco = null;
              if (!actif()) return;
              if (err === 'not-allowed' || err === 'service-not-allowed') message = 'Micro refusé : touche le micro pour l’autoriser (ou autorise-le dans les réglages du navigateur).';
              else if (err === 'network') message = 'Pas de réseau pour la dictée.';
              else if (!t) message = 'Je n’ai rien entendu : touche le micro et parle.';
              texte = t || '';
              if (texte && etat === 'ecoute') { envoyer(); return; }
              if (etat === 'ecoute') { etat = 'pret'; afficher(); }
            } });
          vibrer(40);
        } catch (err) { reco = null; etat = 'pret'; message = 'Touche le micro pour démarrer la dictée.'; afficher(); }
      }

      function arreter() { if (reco) { try { reco.stop(); } catch (e) {} } }

      function envoyer() {
        var phrase = corrigerNoms((avant ? avant + ' ' : '') + texte.trim());
        if (!texte.trim()) return;
        if (!ctx.apiUrl || !ctx.cle) { etat = 'erreur'; message = 'Serveur des tâches non réglé : Réglages → carte Tâches.'; afficher(); return; }
        etat = 'envoi'; message = ''; afficher();
        var agent = PM.Prefs.get('agent', '') || PM.Prefs.get('tp_moi', '') || 'Dictée';
        PM.Api.appeler(ctx.apiUrl, { action: 'dictee', cle: ctx.cle, texte: phrase, agent: agent }, 90000).then(function (j) {
          if (!actif()) return;
          if (!j || !j.ok) throw new Error(j && j.erreur || 'Réponse inattendue du serveur.');
          if (j.question) { avant = phrase; etat = 'question'; message = j.question; texte = ''; afficher(); dire(j.question, function () { setTimeout(function () { if (actif() && etat === 'question') ecouter(); }, 300); }); return; }
          avant = ''; resultat = j; photos = {}; etat = 'fait'; texte = ''; annule = false; vibrer([60, 60, 60]); afficher();
          var ts = j.taches || [];
          dire((ts.length > 1 ? ts.length + ' tâches créées. ' : 'Tâche créée. ') + ts.map(function (t) {
            return [t.titre, (t.executants || []).length ? 'pour ' + t.executants.map(function (n) { return n.split(' ')[0]; }).join(' et ') : '',
              t.equipe ? 'à ' + t.equipe : '', t.echeance ? 'échéance ' + jourParle(t.echeance) : '', t.priorite ? 'priorité ' + t.priorite : ''].filter(Boolean).join(', ');
          }).join('. ') + (j.nouveauxOperateurs && j.nouveauxOperateurs.length ? '. J’ai ajouté ' + j.nouveauxOperateurs.join(' et ') + ' aux opérateurs.' : ''));
        })['catch'](function (e) {
          if (!actif()) return;
          etat = 'erreur'; message = (e && e.message) || 'Envoi impossible.'; texte = phrase; avant = ''; afficher();
          dire('La tâche n’a pas été créée.');
        });
      }

      /* ---------- photos sur une tâche qui vient d'être créée ---------- */
      function ajouterPhotos(t, camera) {
        var attrs = { type: 'file', accept: 'image/*', style: 'position:fixed;left:-9999px;top:0;opacity:0' };
        if (camera) attrs.capture = 'environment'; else attrs.multiple = 'multiple';
        var f = el('input', attrs);
        document.body.appendChild(f);
        f.addEventListener('change', function () {
          var fichiers = Array.prototype.slice.call(f.files || []).slice(0, 8); f.remove();
          if (!fichiers.length) return;
          fichiers.reduce(function (suite, fichier) {
            return suite.then(function () {
              return redimensionner(fichier, 1600, 0.82).then(function (data) {
                var ph = { data: data, etat: 'envoi', photoId: PM.uid(), nom: (fichier.name || 'photo.jpg').replace(/[^\w.\-]+/g, '_') };
                (photos[t.id] = photos[t.id] || []).push(ph); afficher();
                return envoyerPhoto(t, ph);
              });
            });
          }, Promise.resolve())['catch'](function () { PM.toast('Impossible de lire cette photo.'); });
        });
        f.click();
      }
      function envoyerPhoto(t, ph) {
        ph.etat = 'envoi'; afficher();
        var item = { id: PM.uid(), type: 'photo.ajouter', photoId: ph.photoId, tacheId: t.id, photo: ph.data.split(',')[1] || '', nomFichier: ph.nom,
          agent: PM.Prefs.get('agent', '') || 'Dictée', date: new Date().toISOString() };
        return PM.Api.appeler(ctx.apiUrl, { action: 'enregistrer', cle: ctx.cle, items: [item] }, 90000).then(function (j) {
          if (!j || !j.ok || (j.rejets || []).length || (j.restants || []).length) throw new Error('refusée');
          ph.etat = 'ok'; vibrer(40); afficher();
        })['catch'](function () { ph.etat = 'erreur'; afficher(); });
      }

      function annuler() {
        if (!resultat || !resultat.taches || annule) return;
        var maintenant = new Date().toISOString();
        var items = resultat.taches.map(function (t) { return { id: PM.uid(), type: 'taches.supprimer', tacheId: t.id, agent: PM.Prefs.get('agent', '') || 'Dictée', date: maintenant }; });
        annule = true; afficher();
        PM.Api.appeler(ctx.apiUrl, { action: 'enregistrer', cle: ctx.cle, items: items }, 60000).then(function (j) {
          if (!j || !j.ok || (j.rejets || []).length) throw new Error('Annulation refusée');
          PM.toast(items.length > 1 ? 'Tâches supprimées' : 'Tâche supprimée');
          resultat = null; etat = 'pret'; afficher();
        })['catch'](function () { annule = false; PM.toast('Annulation impossible : supprime la tâche dans l’outil Tâches.', 4000); afficher(); });
      }

      function afficher() {
        if (!actif()) return;
        vue.innerHTML = '';
        var r = el('div', { class: 'dc' });
        vue.appendChild(r);

        var micro = el('button', { type: 'button', class: 'dc-micro' + (etat === 'ecoute' ? ' actif' : '') + (etat === 'envoi' ? ' attente' : ''),
          'aria-label': etat === 'ecoute' ? 'Arrêter et envoyer' : 'Dicter une tâche',
          disabled: etat === 'envoi' ? 'disabled' : null,
          onclick: function () { if (etat === 'ecoute') arreter(); else { avant = etat === 'question' ? avant : ''; ecouter(); } } }, [PM.icone('micro', 56)]);
        var statut = {
          pret: 'Touche le micro et dis ta tâche',
          ecoute: 'Je t’écoute… dis « c’est parti » ou touche le micro quand tu as fini',
          envoi: 'Création de la tâche…',
          fait: 'C’est fait',
          question: message,
          erreur: message
        }[etat];
        r.appendChild(el('div', { class: 'dc-haut' }, [micro, el('div', { class: 'dc-statut' + (etat === 'erreur' ? ' erreur' : '') + (etat === 'question' ? ' question' : '') }, [statut])]));
        if (message && etat === 'pret') r.appendChild(el('p', { class: 'dc-aide' }, [message]));

        if (etat === 'ecoute' || etat === 'erreur' || etat === 'question' || (etat === 'pret' && texte)) {
          var zone = el('textarea', { class: 'dc-texte', rows: 3, placeholder: 'La phrase dictée s’affiche ici (tu peux la corriger)' });
          zone.value = texte;
          zone.addEventListener('input', function () { texte = zone.value; });
          r.appendChild(zone);
          if (etat !== 'ecoute') r.appendChild(el('button', { type: 'button', class: 'btn-principal dc-envoyer', onclick: function () { texte = zone.value; envoyer(); } }, ['Créer la tâche']));
        }
        if (avant && (etat === 'question' || etat === 'ecoute')) r.appendChild(el('p', { class: 'dc-aide' }, ['Déjà dit : « ' + avant + ' »']));

        if (etat === 'fait' && resultat) {
          var liste = el('div', { class: 'dc-resultat' });
          (resultat.taches || []).forEach(function (t) {
            var details = [t.equipe, (t.executants || []).join(', ') || 'sans exécutant', t.echeance ? 'pour le ' + fmtJour(t.echeance) : '', t.priorite ? 'priorité ' + t.priorite : '']
              .filter(Boolean).join(' · ');
            var lp = photos[t.id] || [];
            var vignettes = lp.length ? el('div', { class: 'dc-photos' }, lp.map(function (ph) {
              return el('div', { class: 'dc-vignette ' + ph.etat, onclick: ph.etat === 'erreur' ? function () { envoyerPhoto(t, ph); } : null }, [
                el('img', { src: ph.data, alt: 'Photo' }),
                el('span', {}, [ph.etat === 'ok' ? '✓' : ph.etat === 'envoi' ? '…' : '↻'])]);
            })) : null;
            var nbErr = lp.filter(function (ph) { return ph.etat === 'erreur'; }).length;
            liste.appendChild(el('div', { class: 'dc-tache' + (t.priorite ? ' p-' + t.priorite : '') }, [
              el('b', {}, ['✓ ' + t.titre]), el('span', {}, [details]),
              vignettes,
              nbErr ? el('span', { class: 'dc-erreur' }, ['Photo non envoyée : touche-la pour réessayer']) : null,
              annule ? null : el('div', { class: 'dc-boutons-photo' }, [
                el('button', { type: 'button', class: 'dc-photo', onclick: function () { ajouterPhotos(t, true); } }, ['📷 Photo']),
                el('button', { type: 'button', class: 'dc-photo', onclick: function () { ajouterPhotos(t, false); } }, ['🖼 Galerie'])])
            ]));
          });
          r.appendChild(liste);
          if (resultat.corrections) r.appendChild(el('p', { class: 'dc-aide' }, ['✎ ' + resultat.corrections]));
          if ((resultat.nouveauxOperateurs || []).length) r.appendChild(el('p', { class: 'dc-aide' }, ['Ajouté aux opérateurs : ' + resultat.nouveauxOperateurs.join(', ')]));
          r.appendChild(el('div', { class: 'dc-actions' }, [
            el('button', { type: 'button', class: 'btn-principal', onclick: function () { resultat = null; ecouter(); } }, ['🎤 Autre tâche']),
            el('button', { type: 'button', class: 'dc-lien', disabled: annule ? 'disabled' : null, onclick: annuler }, [annule ? 'Annulation…' : 'Annuler'])
          ]));
          r.appendChild(el('a', { class: 'dc-lien', href: '#outil/taches' }, ['Voir le tableau des tâches →']));
        }
        if (etat === 'pret' && !texte && !resultat) r.appendChild(el('p', { class: 'dc-exemple' }, ['Exemple : ' + EXEMPLE]));
        if ('speechSynthesis' in window) r.appendChild(el('label', { class: 'dc-option' }, [
          el('input', { type: 'checkbox', checked: PM.Prefs.get('dictee_voix', true) ? 'checked' : null,
            onchange: function (e) { PM.Prefs.set('dictee_voix', e.target.checked); if (!e.target.checked && window.speechSynthesis) speechSynthesis.cancel(); } }),
          ' Réponse à voix haute']));
      }

      afficher();
      setTimeout(function () { if (actif() && etat === 'pret') ecouter(); }, 350);   // le micro démarre tout seul
    }
  };
})();
