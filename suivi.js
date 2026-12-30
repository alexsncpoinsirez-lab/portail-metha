/* =====================================================================
   MODULE « TABLEAU DE BORD » — les deux sites — lecture seule
   Courbes et chiffres du relevé quotidien de la supervision.
   Arraincourt : épurateur (CH4) ; Rotte : cogénération. Le contenu suit
   ce que le serveur du site renvoie. Rien n'est saisi ici.
   Sans réseau : dernières données chargées.
   ===================================================================== */
(function () {
  'use strict';
  var PM = window.PM, el = PM.el, NS = 'http://www.w3.org/2000/svg', JOUR = 86400000;
  // colonne du tableau des heures -> noms possibles dans « Suivi des pompes »
  var PORTAIL = {
    'Mélangeur vertical 1': ['Vis mélangeuse verticale 1'], 'Mélangeur vertical 2': ['Vis mélangeuse verticale 2'],
    'Broyeur 1': ['Broyeur 1'], 'Broyeur 2': ['Broyeur 2'], 'Pompe CC 1': ['Pompe CC 1'], 'Pompe CC 2': ['Pompe CC 2'],
    'Pompe liquide 1 (lobes)': ['Pompe à Lobes 1'], 'Pompe liquide 2 (lobes)': ['Pompe à Lobes 2'],
    'Pompe séparateur (Wangen)': ['Wangen séparateur', 'Pompe Wangen'], 'Séparateur': ['Séparateur'],
    'Pompe recirculation 1 (Wangen)': ['Wangen recirculation 1'], 'Pompe recirculation 2 (Wangen)': ['Wangen recirculation 2'],
    'Pompe à lobes': ['Pompe à Lobes']
  };
  function nul(v) { return v === null || v === undefined; }
  function fmt(v, d) { return nul(v) ? '—' : Number(v).toLocaleString('fr-FR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function jma(s) { return s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '—'; }
  function ms(s) { return Date.parse(s + 'T00:00:00Z'); }
  function svg(tag, attrs, parent) { var n = document.createElementNS(NS, tag); Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); }); if (parent) parent.appendChild(n); return n; }

  /* journée complète lue le lendemain (colonne « hier »), sinon cumul au moment du relevé */
  function parJour(D) {
    var j = {};
    D.epurateur.forEach(function (r) { j[r.date] = { date: r.date, ch4: r.ch4Jour, elec: r.elecJour, partiel: true }; });
    D.epurateur.forEach(function (r) { if (nul(r.ch4Hier) && nul(r.elecHier)) return; var v = new Date(ms(r.date) - JOUR).toISOString().slice(0, 10); j[v] = { date: v, ch4: r.ch4Hier, elec: r.elecHier, partiel: false }; });
    return Object.keys(j).sort().map(function (k) { return j[k]; });
  }
  /* Rotte : même règle, tableau « Consommation » de la page Cogénération */
  function parJourCogen(D) {
    var j = {};
    D.cogeneration.forEach(function (r) { j[r.date] = { date: r.date, energie: r.energieJour, biogaz: r.biogazJour, elec: r.elecJour, partiel: true }; });
    D.cogeneration.forEach(function (r) { if (nul(r.energieHier) && nul(r.biogazHier) && nul(r.elecHier)) return; var v = new Date(ms(r.date) - JOUR).toISOString().slice(0, 10); j[v] = { date: v, energie: r.energieHier, biogaz: r.biogazHier, elec: r.elecHier, partiel: false }; });
    return Object.keys(j).sort().map(function (k) { return j[k]; });
  }
  /* Rotte : production théorique = puissance maximale du moteur x heures écoulées (24 h, ou jusqu'à l'heure du relevé) */
  var P_MAX = 1169; // kW
  function production(D) {
    var heures = {};
    D.cogeneration.forEach(function (r) { heures[r.date] = r.heure; });
    return parJourCogen(D).filter(function (r) { return !nul(r.energie); }).map(function (r) {
      var m = r.partiel ? /^(\d+):(\d+)/.exec(heures[r.date] || '') : null, theo = P_MAX * (m ? +m[1] + m[2] / 60 : 24);
      return { date: r.date, partiel: r.partiel, reel: r.energie, theo: Math.round(theo), taux: theo > 0 ? r.energie / theo * 100 : null, manque: Math.round(theo - r.energie) };
    });
  }
  function incorpoSimple(D) {
    return D.incorporation.map(function (r, i) { return { date: r.date, t: !nul(r.jour) ? r.jour : !nul(r.kg) ? r.kg / 1000 : null, cumul: r.total, partiel: i === D.incorporation.length - 1 }; });
  }
  function valable(d) { return !!d && (Array.isArray(d.epurateur) || Array.isArray(d.cogeneration)); }
  /* différence des totaux (T) ; sans relevé précédent, compteur du jour (kg / 1000) */
  function incorpo(D) {
    function q(jour, kg) { return !nul(jour) ? jour : !nul(kg) ? kg / 1000 : null; }
    return D.incorporation.map(function (r, i) { var a = q(r.jour1, r.kg1), b = q(r.jour2, r.kg2);
      return { date: r.date, i1: a, i2: b, total: nul(a) || nul(b) ? null : a + b, partiel: i === D.incorporation.length - 1 }; });
  }
  function machines(D) {
    var d = D.heures[D.heures.length - 1], p = D.heures[D.heures.length - 2];
    if (!d) return [];
    var jours = p ? (Date.parse(d.date + 'T' + d.heure + ':00Z') - Date.parse(p.date + 'T' + p.heure + ':00Z')) / JOUR : 0;
    return D.machines.map(function (nom, i) {
      var c = d.valeurs[i], a = p ? p.valeurs[i] : null, f = nul(c) || nul(a) ? null : c - a, der = null;
      (PORTAIL[nom] || [nom]).forEach(function (n) { if (nul(der) && !nul(D.interventions[n])) der = D.interventions[n]; });
      return { nom: nom, compteur: c, faites: f, parJour: nul(f) || !(jours > 0) ? null : f / jours, depuis: nul(c) || nul(der) ? null : c - der };
    });
  }

  /* évolution entre les deux dernières valeurs connues ; points = écart en points au lieu d'un pourcentage */
  function evolution(rows, c, points) {
    var l = rows.filter(function (r) { return !nul(r[c]); }), a = l[l.length - 2], b = l[l.length - 1];
    if (!a || (!points && !a[c])) return null;
    var e = points ? b[c] - a[c] : (b[c] - a[c]) / Math.abs(a[c]) * 100, plat = Math.abs(e) < .05;
    return (plat ? '= stable' : (e > 0 ? '▲ +' : '▼ −') + fmt(Math.abs(e), 1) + (points ? ' pt' : ' %')) + ' vs ' + jma(a.date).slice(0, 5);
  }
  /* un point par date : le dernier relevé de la journée */
  function parDate(rows) { var j = {}; rows.forEach(function (r) { j[r.date] = r; }); return Object.keys(j).sort().map(function (k) { return j[k]; }); }
  /* heures faites par jour, d'après deux relevés qui se suivent (ramenées à 24 h) ; relevés trop proches ignorés */
  function heuresParJour(rows, lire) {
    var l = parDate(rows).filter(function (r) { return !nul(lire(r)); });
    function quand(r) { return Date.parse(r.date + 'T' + (/^\d\d:\d\d$/.test(r.heure || '') ? r.heure : '00:00') + ':00Z'); }
    return l.map(function (r, i) { var a = l[i - 1], d = a ? (quand(r) - quand(a)) / JOUR : 0; return { date: r.date, h: d >= .25 ? (lire(r) - lire(a)) / d : null }; });
  }
  /* moyenne des 7 derniers jours du calendrier (4 valeurs au moins) */
  function avecMoyenne(rows, c) {
    return rows.map(function (r) { var v = rows.filter(function (a) { var j = (ms(r.date) - ms(a.date)) / JOUR; return j >= 0 && j < 7 && !nul(a[c]); });
      return Object.assign({}, r, { moy: v.length < 4 ? null : v.reduce(function (t, a) { return t + a[c]; }, 0) / v.length }); });
  }
  /* rapport entre deux quantités par jour ; sur 7 jours : somme / somme, pour lisser le retard du gaz sur l'incorporation */
  function rapport(hauts, h, bas, b, sept) {
    var j = {}; bas.forEach(function (r) { j[r.date] = r[b]; });
    var l = terminees(hauts).filter(function (r) { return !nul(r[h]) && j[r.date] > 0; });
    return l.map(function (r) { var v = l.filter(function (a) { var d = (ms(r.date) - ms(a.date)) / JOUR; return d >= 0 && d < (sept ? 7 : 1); }), x = 0, y = 0;
      v.forEach(function (a) { x += a[h]; y += j[a.date]; }); return { date: r.date, v: x / y }; });
  }
  function terminees(rows) { return rows.filter(function (r) { return !r.partiel; }); }
  /* courbe lissée qui passe par tous les points sans jamais les dépasser (cubique monotone) */
  function lisse(P) {
    var n = P.length, d = 'M' + P[0][0].toFixed(1) + ',' + P[0][1].toFixed(1), p = [], t = [], i;
    for (i = 0; i < n - 1; i++) p.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (i = 0; i < n; i++) t.push(i === 0 ? p[0] || 0 : i === n - 1 ? p[n - 2] : p[i - 1] * p[i] <= 0 ? 0 : 2 * p[i - 1] * p[i] / (p[i - 1] + p[i]));
    for (i = 0; i < n - 1; i++) { var h = (P[i + 1][0] - P[i][0]) / 3;
      d += 'C' + [P[i][0] + h, P[i][1] + t[i] * h, P[i + 1][0] - h, P[i + 1][1] - t[i + 1] * h, P[i + 1][0], P[i + 1][1]].map(function (v) { return v.toFixed(1); }).join(','); }
    return d;
  }
  var numero = 0;

  function courbe(boite, tout, series, unite, dec, periode, libelle) {
    boite.innerHTML = '';
    var rows = tout.filter(function (r) { return series.some(function (s) { return !nul(r[s.c]); }); });
    if (!rows.length) { boite.appendChild(el('div', { class: 'vide-msg' }, ['Pas encore assez de relevés pour tracer la courbe.'])); return; }
    var fin = ms(rows[rows.length - 1].date);
    rows = rows.filter(function (r) { return ms(r.date) > fin - periode * JOUR; });
    var W = boite.clientWidth || 320, H = 220, vals = [];
    rows.forEach(function (r) { series.forEach(function (s) { if (!nul(r[s.c])) vals.push(r[s.c]); }); });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), marge = series[0].serre ? Math.max((hi - lo) * .25, 1) : Math.max((hi - lo) * .25, hi * .05);
    if (!(marge > 0)) marge = 1;
    var zoom = series[0].serre || series[0].zoom; // sinon l'échelle part de zéro
    lo = zoom ? Math.max(0, lo - marge) : Math.min(0, lo); hi += marge;
    var brut = (hi - lo) / 4, p10 = Math.pow(10, Math.floor(Math.log(brut) / Math.LN10)), m = brut / p10, pas = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p10;
    lo = Math.floor(lo / pas) * pas; hi = Math.ceil(hi / pas) * pas;
    var s0 = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': libelle }, boite);
    var g = Math.max(String(fmt(hi)).length, pas < .01 ? 5 : pas < .1 ? 4 : pas < 1 ? 3 : 0) * 7 + 12, haut = 12, bas = H - 28;
    function y(v) { return bas - (v - lo) / (hi - lo) * (bas - haut); }
    for (var v = lo; v <= hi + pas / 2; v += pas) {
      svg('line', { x1: g, x2: W, y1: y(v), y2: y(v), class: 'sv-grille' }, s0);
      svg('text', { x: g - 8, y: y(v) + 4, 'text-anchor': 'end' }, s0).textContent = fmt(v, pas < .1 ? (pas < .01 ? 3 : 2) : pas < 1 ? 1 : 0);
    }
    var t0 = ms(rows[0].date), t1 = ms(rows[rows.length - 1].date);
    if (t0 === t1) { t0 -= JOUR; t1 += JOUR; }
    function x(r) { return g + 20 + (ms(r.date) - t0) / (t1 - t0) * (W - g - 40); }
    var saut = Math.max(1, Math.ceil(46 / ((W - g - 40) / ((t1 - t0) / JOUR)))), der = ms(rows[rows.length - 1].date);
    rows.forEach(function (r) { if (Math.round((der - ms(r.date)) / JOUR) % saut === 0) svg('text', { x: x(r), y: H - 8, 'text-anchor': 'middle' }, s0).textContent = r.date.slice(8, 10) + '/' + r.date.slice(5, 7); });
    var trait = svg('line', { y1: haut, y2: bas, x1: 0, x2: 0, class: 'sv-trait', visibility: 'hidden' }, s0);
    series.forEach(function (s, rang) {
      var pts = rows.filter(function (r) { return !nul(r[s.c]); });
      if (!pts.length) return;
      var P = pts.map(function (r) { return [x(r), y(r[s.c])]; }), trace = lisse(P);
      if (rang === 0 && P.length > 1) {
        var id = 'sv-deg-' + (++numero), deg = svg('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, svg('defs', {}, s0));
        svg('stop', { offset: 0, style: 'stop-color:' + s.k + ';stop-opacity:.42' }, deg); svg('stop', { offset: 1, style: 'stop-color:' + s.k + ';stop-opacity:0' }, deg);
        svg('path', { d: trace + 'L' + P[P.length - 1][0].toFixed(1) + ',' + bas + 'L' + P[0][0].toFixed(1) + ',' + bas + 'Z', fill: 'url(#' + id + ')' }, s0);
      }
      svg('path', { d: trace, style: 'stroke:' + s.k, class: 'sv-ligne' + (s.tirets ? ' sv-tirets' : '') }, s0);
      (s.tirets && P.length > 1 ? [] : rows.length > 62 ? pts.slice(-1) : pts).forEach(function (r) { svg('circle', { cx: x(r), cy: y(r[s.c]), r: 4, class: 'sv-point' + (r.partiel ? ' sv-creux' : ''), style: 'stroke:' + s.k + (r.partiel ? '' : ';fill:' + s.k) }, s0); });
    });
    var bulle = el('div', { class: 'sv-bulle', hidden: 'hidden' }); boite.appendChild(bulle);
    function montrer(ev) {
      var px = ev.clientX - s0.getBoundingClientRect().left, r = rows.reduce(function (a, b) { return Math.abs(x(b) - px) < Math.abs(x(a) - px) ? b : a; }), X = x(r);
      trait.setAttribute('x1', X); trait.setAttribute('x2', X); trait.setAttribute('visibility', 'visible');
      bulle.innerHTML = '';
      bulle.appendChild(el('b', {}, [jma(r.date) + (r.partiel ? ' (au relevé)' : '')]));
      series.forEach(function (s) { bulle.appendChild(el('div', {}, [(s.n ? s.n + ' : ' : '') + fmt(r[s.c], dec) + (nul(r[s.c]) ? '' : ' ' + unite)])); });
      bulle.hidden = false;
      bulle.style.left = Math.max(0, X + 12 + bulle.offsetWidth > W ? X - 12 - bulle.offsetWidth : X + 12) + 'px';
    }
    s0.addEventListener('pointermove', montrer); s0.addEventListener('pointerdown', montrer);
    s0.addEventListener('pointerleave', function () { bulle.hidden = true; trait.setAttribute('visibility', 'hidden'); });
  }

  window.MODULES.suivi = {
    afficher: function (vue, ctx) {
      var CLE = 'suivi_donnees_' + ctx.site.id, D = null, periode = +PM.Prefs.get('suivi_periode', 31) || 31, dessins = [];
      vue.appendChild(el('div', { class: 'chargement' }, [el('div', { class: 'squelette' }), el('div', { class: 'squelette' })]));
      PM.DB.get(CLE).then(function (d) {
        D = valable(d) ? d : null;
        if (D) afficher();
        if (ctx.apiUrl) rafraichir(); else if (!D) erreur('Serveur du site non réglé.');
      });
      function erreur(txt) {
        vue.innerHTML = '';
        vue.appendChild(el('div', { class: 'vide-msg' }, ['Impossible de charger le tableau de bord.', el('br'), el('span', { class: 'petit' }, [txt]), el('br'), el('br'),
          el('button', { class: 'btn-second', onclick: rafraichir }, ['Réessayer']), ' ', el('button', { class: 'btn-second', onclick: function () { location.hash = 'reglages'; } }, ['Ouvrir les réglages'])]));
      }
      function rafraichir() {
        PM.Api.appeler(ctx.apiUrl, { action: 'suivi.donnees', cle: ctx.cle }, 40000).then(function (j) {
          delete j.ok;
          if (!valable(j)) throw new Error('Réponse incomplète du serveur');
          D = j; PM.DB.set(CLE, j);
          if (vue.isConnected) afficher();
        })['catch'](function (e) {
          if (!D) erreur(e.message); else PM.toast((PM.raison ? PM.raison(e) : 'Hors ligne') + ' : données du dernier chargement', 4000);
        });
      }
      function carte(couleur, titre, valeur, unite, detail, evo) {
        var n = el('div', { class: 'sv-tuile sv-t-' + couleur }, [el('div', { class: 'sv-lib' }, [titre]), el('div', { class: 'sv-val' }, [valeur, el('small', {}, [' ' + unite])]), evo ? el('div', { class: 'sv-evo' }, [evo]) : null, detail ? el('div', { class: 'sv-det' }, [detail]) : null]);
        n.svNom = titre;
        return n;
      }
      /* valeur proposée dans « Choisir », pas affichée au départ */
      function option(couleur, titre, valeur, unite, detail) { var n = carte(couleur, titre, valeur, unite, detail); n.svOption = true; return n; }
      function graphique(titre, note, rows, series, unite, dec) {
        var boite = el('div', { class: 'sv-graph' });
        dessins.push(function () { if (boite.isConnected) courbe(boite, rows, series, unite, dec, periode, titre); });
        var n = el('div', { class: 'sv-carte sv-courbe' }, [el('h2', {}, [titre]), el('p', { class: 'petit' }, [note]),
          series.length > 1 ? el('div', { class: 'sv-leg petit' }, series.map(function (s) { return el('span', {}, [el('i', { style: 'background:' + s.k }), s.n]); })) : null, boite]);
        n.svNom = titre;
        return n;
      }
      /* une valeur par journée terminée + moyenne sur 7 jours dès qu'elle existe */
      function quotidienne(titre, note, rows, c, k, unite, dec, zoom, plus) {
        var l = avecMoyenne(terminees(rows), c), s = [{ c: c, n: 'Par jour', k: 'var(--sv-' + k + ')', zoom: zoom }].concat(plus || []);
        if (l.some(function (r) { return !nul(r.moy); })) s.push({ c: 'moy', n: 'Moyenne 7 jours', k: 'var(--sv-gris)', tirets: true });
        return graphique(titre, note + ' Journées terminées seulement.', l, s, unite, dec);
      }
      /* courbe proposée dans « Choisir », pas affichée au départ */
      function courbeOption(titre, note, rows, c, k, unite, dec, serre) { var n = graphique(titre, note, rows, [{ c: c, k: 'var(--sv-' + k + ')', serre: serre }], unite, dec); n.svOption = true; return n; }
      function courbesMachines() {
        var teintes = ['cyan', 'vert', 'orange', 'violet', 'bleu'], note = 'Heures faites par jour, d’après deux relevés qui se suivent.';
        return D.machines.map(function (nom, i) { return courbeOption(nom + ' : heures par jour', note, heuresParJour(D.heures, function (r) { return r.valeurs[i]; }), 'h', teintes[i % teintes.length], 'h', 1); });
      }
      function contenuEpurateur() {
        var e = D.epurateur[D.epurateur.length - 1] || {}, inc = incorpo(D), i = inc[inc.length - 1] || {}, jours = parJour(D), rel = parDate(D.epurateur), relInc = parDate(D.incorporation);
        return {
          phrase: ['Dernier relevé le ', el('b', {}, [jma(e.date)]), ' à ' + (e.heure || '—') + ' : injection à ', el('b', {}, [fmt(e.debit)]), ' Nm³/h.'],
          chiffres: [
            carte('vert', 'CH4 produit la veille', fmt(e.ch4Hier), 'Nm³', 'Jour du relevé : ' + fmt(e.ch4Jour) + ' Nm³', evolution(terminees(jours), 'ch4')),
            carte('cyan', 'Biométhane injecté ce mois', fmt(e.injMois), 'Nm³', 'Total : ' + fmt(e.injTotal) + ' Nm³'),
            carte('orange', 'Incorporé, les deux', fmt(i.total, 1), 'T', 'Incorpo 1 : ' + fmt(i.i1, 1) + ' T · Incorpo 2 : ' + fmt(i.i2, 1) + ' T', evolution(inc, 'total')),
            carte('violet', 'Électricité la veille', fmt(e.elecHier), 'kWh', 'Jour du relevé : ' + fmt(e.elecJour) + ' kWh', evolution(terminees(jours), 'elec')),
            carte('gris', 'Fonctionnement épurateur', fmt(e.heures), 'h', 'Puissance au relevé : ' + fmt(e.puissance, 1) + ' kW'),
            option('vert', 'CH4 produit, total', fmt(e.ch4Total), 'Nm³'),
            option('cyan', 'Débit injecté au relevé', fmt(e.debit), 'Nm³/h'),
            option('cyan', 'Biométhane injecté, total', fmt(e.injTotal), 'Nm³'),
            option('violet', 'Puissance consommée au relevé', fmt(e.puissance, 1), 'kW'),
            option('violet', 'Électricité consommée, total', fmt(e.elecTotal), 'kWh'),
            option('orange', 'Incorpo 1, total', fmt((D.incorporation[D.incorporation.length - 1] || {}).total1), 'T'),
            option('orange', 'Incorpo 2, total', fmt((D.incorporation[D.incorporation.length - 1] || {}).total2), 'T'),
            option('orange', 'Incorpo 1, jour du relevé', fmt(i.i1, 1), 'T'),
            option('orange', 'Incorpo 2, jour du relevé', fmt(i.i2, 1), 'T')
          ],
          courbes: [
            quotidienne('CH4 produit par jour', 'En Nm³.', jours, 'ch4', 'vert', 'Nm³', 0),
            graphique('Quantité incorporée par jour', 'En tonnes. Journées terminées seulement.', terminees(inc), [{ c: 'i1', n: 'Incorpo 1', k: 'var(--sv-cyan)' }, { c: 'i2', n: 'Incorpo 2', k: 'var(--sv-vert)' }, { c: 'total', n: 'Les deux', k: 'var(--sv-orange)' }], 'T', 1),
            quotidienne('Électricité consommée par jour', 'En kWh, page Épurateur.', jours, 'elec', 'violet', 'kWh', 0),
            graphique('CH4 par tonne incorporée', 'En Nm³ par tonne, sur les 7 derniers jours (moins au début). Échelle resserrée.', rapport(jours, 'ch4', inc, 'total', true), [{ c: 'v', k: 'var(--sv-orange)', zoom: true }], 'Nm³/T', 0),
            graphique('Électricité par Nm³ de CH4', 'En kWh par Nm³, par journée terminée. Plus c’est bas, mieux c’est. Échelle resserrée.', rapport(jours, 'elec', jours, 'ch4'), [{ c: 'v', k: 'var(--sv-bleu)', zoom: true }], 'kWh/Nm³', 3),
            courbeOption('Débit injecté', 'Valeur lue au moment du relevé.', rel, 'debit', 'cyan', 'Nm³/h', 0),
            courbeOption('Biométhane injecté dans le mois', 'Cumul du mois en cours, à chaque relevé. Repart de zéro chaque mois.', rel, 'injMois', 'cyan', 'Nm³', 0),
            courbeOption('Biométhane injecté, total', 'Compteur total, à chaque relevé.', rel, 'injTotal', 'cyan', 'Nm³', 0, true),
            courbeOption('CH4 produit, total', 'Compteur total, à chaque relevé.', rel, 'ch4Total', 'vert', 'Nm³', 0, true),
            courbeOption('Puissance consommée', 'Valeur lue au moment du relevé.', rel, 'puissance', 'violet', 'kW', 1),
            courbeOption('Électricité consommée, total', 'Compteur total, à chaque relevé.', rel, 'elecTotal', 'violet', 'kWh', 0, true),
            courbeOption('Fonctionnement épurateur par jour', 'Heures faites par jour, d’après deux relevés qui se suivent.', heuresParJour(rel, function (r) { return r.heures; }), 'h', 'bleu', 'h', 1),
            courbeOption('Incorpo 1, total', 'Compteur total, à chaque relevé.', relInc, 'total1', 'orange', 'T', 0, true),
            courbeOption('Incorpo 2, total', 'Compteur total, à chaque relevé.', relInc, 'total2', 'orange', 'T', 0, true)
          ]
        };
      }
      function contenuCogen() {
        var e = D.cogeneration[D.cogeneration.length - 1] || {}, inc = incorpoSimple(D), i = inc[inc.length - 1] || {}, jours = parJourCogen(D), prod = production(D), pv = prod.filter(function (r) { return !r.partiel; }).slice(-1)[0] || {}, pr = prod[prod.length - 1] || {}, rel = parDate(D.cogeneration);
        return {
          phrase: ['Dernier relevé le ', el('b', {}, [jma(e.date)]), ' à ' + (e.heure || '—') + ' : ', el('b', {}, [fmt(e.puissance)]), ' kW produits.'],
          chiffres: [
            carte('bleu', 'Taux de production la veille', fmt(pv.taux, 1), '%', 'Au dernier relevé : ' + fmt(pr.taux, 1) + ' %', evolution(terminees(prod), 'taux', true)),
            carte('rose', 'Production manquante la veille', fmt(pv.manque), 'kWh', 'Théorique : ' + fmt(pv.theo) + ' kWh', evolution(terminees(prod), 'manque')),
            carte('cyan', 'Énergie produite la veille', fmt(e.energieHier), 'kWh', 'Jour du relevé : ' + fmt(e.energieJour) + ' kWh', evolution(terminees(jours), 'energie')),
            carte('vert', 'Biogaz consommé la veille', fmt(e.biogazHier), 'm³', 'Jour du relevé : ' + fmt(e.biogazJour) + ' m³', evolution(terminees(jours), 'biogaz')),
            carte('orange', 'Incorporé le jour du relevé', fmt(i.t, 1), 'T', 'Total : ' + fmt(i.cumul) + ' T', evolution(inc, 't')),
            carte('violet', 'Électricité la veille', fmt(e.elecHier), 'kWh', 'Jour du relevé : ' + fmt(e.elecJour) + ' kWh', evolution(terminees(jours), 'elec')),
            carte('gris', 'Fonctionnement cogénération', fmt(e.heures), 'h', 'Énergie totale : ' + fmt(e.energieTotal) + ' kWh'),
            option('bleu', 'Puissance au relevé', fmt(e.puissance), 'kW', 'Maximum : ' + fmt(P_MAX) + ' kW'),
            option('cyan', 'Énergie produite, total', fmt(e.energieTotal), 'kWh'),
            option('vert', 'Débit de biogaz au relevé', fmt(e.debit, 1), 'm³/h'),
            option('vert', 'Biogaz consommé, total', fmt(e.biogazTotal), 'm³'),
            option('violet', 'Puissance consommée au relevé', fmt(e.elecActuel, 1), 'kW'),
            option('violet', 'Électricité consommée, total', fmt(e.elecTotal), 'kWh'),
            option('orange', 'Incorporé, total', fmt(i.cumul), 'T')
          ],
          courbes: [
            quotidienne('Production réelle et théorique', 'En kWh. Théorique : ' + fmt(P_MAX) + ' kW en continu, soit ' + fmt(P_MAX * 24) + ' kWh par jour.', prod, 'reel', 'cyan', 'kWh', 0, false, [{ c: 'theo', n: 'Théorique', tirets: true, k: 'var(--sv-orange)' }]),
            quotidienne('Taux de production par jour', 'En % du théorique. 100 % : pleine puissance toute la journée. Échelle resserrée.', prod, 'taux', 'bleu', '%', 1, true),
            quotidienne('Biogaz consommé par jour', 'En m³.', jours, 'biogaz', 'vert', 'm³', 0),
            quotidienne('Quantité incorporée par jour', 'En tonnes.', inc, 't', 'orange', 'T', 1),
            quotidienne('Électricité consommée par jour', 'En kWh, page Cogénération.', jours, 'elec', 'violet', 'kWh', 0),
            graphique('Énergie par m³ de biogaz', 'En kWh par m³, par journée terminée. Dépend du moteur et de la qualité du gaz. Échelle resserrée.', rapport(jours, 'energie', jours, 'biogaz'), [{ c: 'v', k: 'var(--sv-vert)', zoom: true }], 'kWh/m³', 2),
            graphique('Énergie par tonne incorporée', 'En kWh par tonne, sur les 7 derniers jours (moins au début). Échelle resserrée.', rapport(jours, 'energie', inc, 't', true), [{ c: 'v', k: 'var(--sv-orange)', zoom: true }], 'kWh/T', 0),
            courbeOption('Production manquante par jour', 'En kWh : théorique moins réel. Journées terminées seulement.', terminees(prod), 'manque', 'rose', 'kWh', 0),
            courbeOption('Puissance produite', 'Valeur lue au moment du relevé.', rel, 'puissance', 'bleu', 'kW', 0),
            courbeOption('Énergie produite, total', 'Compteur total, à chaque relevé.', rel, 'energieTotal', 'cyan', 'kWh', 0, true),
            courbeOption('Débit de biogaz', 'Valeur lue au moment du relevé.', rel, 'debit', 'vert', 'm³/h', 1),
            courbeOption('Biogaz consommé, total', 'Compteur total, à chaque relevé.', rel, 'biogazTotal', 'vert', 'm³', 0, true),
            courbeOption('Puissance consommée', 'Valeur lue au moment du relevé.', rel, 'elecActuel', 'violet', 'kW', 1),
            courbeOption('Électricité consommée, total', 'Compteur total, à chaque relevé.', rel, 'elecTotal', 'violet', 'kWh', 0, true),
            courbeOption('Fonctionnement cogénération par jour', 'Heures faites par jour, d’après deux relevés qui se suivent.', heuresParJour(rel, function (r) { return r.heures; }), 'h', 'bleu', 'h', 1),
            courbeOption('Incorporé, total', 'Compteur total, à chaque relevé.', parDate(inc), 'cumul', 'orange', 'T', 0, true)
          ],
          detail: el('div', { class: 'sv-carte' }, [el('h2', {}, ['Production par jour']), el('p', { class: 'petit' }, ['Les 31 dernières journées, de la plus récente à la plus ancienne.']),
            el('div', { class: 'sv-defile' }, [el('table', { class: 'sv-table' }, [
              el('thead', {}, [el('tr', {}, ['Jour', 'Réel (kWh)', 'Théorique (kWh)', 'Taux (%)', 'Manque (kWh)'].map(function (t) { return el('th', {}, [t]); }))]),
              el('tbody', {}, prod.slice(-31).reverse().map(function (r) { return el('tr', {}, [jma(r.date) + (r.partiel ? ' (au relevé)' : ''), fmt(r.reel), fmt(r.theo), fmt(r.taux, 1), fmt(r.manque)].map(function (t) { return el('td', {}, [t]); })); }))])])])
        };
      }
      /* « Choisir » : ce que chacun affiche, gardé sur son appareil. Seuls les écarts avec le réglage de départ sont notés. */
      var CLE_CHOIX = 'suivi_choix_' + ctx.site.id, ouvert = false;
      function choix() { var c = PM.Prefs.get(CLE_CHOIX, {}); return c && typeof c === 'object' ? c : {}; }
      function visible(groupe, nom, optionnel) { var v = choix()[groupe + ':' + nom]; return v === undefined ? !optionnel : !!v; }
      function reglerVisible(groupe, nom, optionnel, oui) { var c = Object.assign({}, choix()), k = groupe + ':' + nom; if (oui === !optionnel) delete c[k]; else c[k] = oui; PM.Prefs.set(CLE_CHOIX, c); }
      function panneau(groupes, change) {
        return el('div', { class: 'sv-carte sv-choix' }, [
          el('h2', {}, ['Choisir ce qui est affiché']),
          el('p', { class: 'petit' }, ['Ton choix reste sur cet appareil. Il ne change rien pour les collègues ni dans le Drive.'])
        ].concat(groupes.map(function (g) {
          var cases = [], tout = el('button', { class: 'sv-tout', type: 'button', onclick: function () {
            var oui = cases.some(function (c) { return !c.checked; });
            cases.forEach(function (c, i) { c.checked = oui; reglerVisible(g.id, g.liste[i].nom, g.liste[i].option, oui); }); libelle(); change();
          } });
          function libelle() { tout.textContent = cases.some(function (c) { return !c.checked; }) ? 'Tout cocher' : 'Tout décocher'; tout.setAttribute('aria-label', tout.textContent + ' : ' + g.titre); }
          var f = el('fieldset', {}, [el('legend', {}, [g.titre]), tout].concat(g.liste.map(function (o) {
            var c = el('input', { type: 'checkbox' }); c.checked = visible(g.id, o.nom, o.option); cases.push(c);
            c.addEventListener('change', function () { reglerVisible(g.id, o.nom, o.option, c.checked); libelle(); change(); });
            return el('label', {}, [c, el('span', {}, [o.nom])]);
          })));
          libelle(); return f;
        }), [el('div', { class: 'sv-choix-pied' }, [
          el('button', { class: 'btn-second', type: 'button', onclick: function () { PM.Prefs.set(CLE_CHOIX, {}); afficher(); } }, ['Affichage de départ']),
          el('button', { class: 'btn-second', type: 'button', onclick: function () { ouvert = false; afficher(); } }, ['Terminé'])])]));
      }
      function afficher() {
        var y = window.scrollY, h = D.heures[D.heures.length - 1], p = D.heures[D.heures.length - 2];
        vue.innerHTML = ''; dessins = [];
        var C = D.cogeneration ? contenuCogen() : contenuEpurateur();
        var sel = el('select', { 'aria-label': 'Période des courbes', onchange: function () { periode = +sel.value; PM.Prefs.set('suivi_periode', periode); dessiner(); } },
          [[14, '14 jours'], [31, '31 jours'], [92, '3 mois'], [366, '1 an']].map(function (o) { return el('option', { value: o[0], selected: o[0] === periode ? 'selected' : null }, [o[1]]); }));
        var lignes = machines(D), parMachine = courbesMachines(), corps = el('div', { class: 'sv' });
        function nommer(n) { return { nom: n.svNom, option: !!n.svOption }; }
        var groupes = [{ id: 'chiffre', titre: 'Chiffres', liste: C.chiffres.map(nommer) }, { id: 'courbe', titre: 'Courbes', liste: C.courbes.map(nommer) },
          { id: 'courbe', titre: 'Courbes des machines', liste: parMachine.map(nommer) },
          { id: 'tableau', titre: 'Tableaux', liste: (C.detail ? [{ nom: 'Production par jour' }] : []).concat([{ nom: 'Heures machine' }]) },
          { id: 'machine', titre: 'Machines du tableau des heures', liste: lignes.map(function (m) { return { nom: m.nom }; }) }];
        var btn = el('button', { class: 'btn-second sv-btn-choix', type: 'button', 'aria-expanded': ouvert ? 'true' : 'false', onclick: function () { ouvert = !ouvert; afficher(); } }, [ouvert ? 'Fermer' : 'Choisir']);
        vue.appendChild(el('div', { class: 'sv' }, [
          el('div', { class: 'sv-tete' }, [el('p', {}, C.phrase), el('div', { class: 'sv-outils' }, [sel, btn])]),
          ouvert ? panneau(groupes, remplir) : null, corps]));
        remplir(); window.scrollTo(0, y);
        function remplir() {
        function garder(groupe, liste) { return liste.filter(function (n) { return visible(groupe, n.svNom, n.svOption); }); }
        var tuiles = garder('chiffre', C.chiffres), courbes = garder('courbe', C.courbes.concat(parMachine)), ms_ = lignes.filter(function (m) { return visible('machine', m.nom); });
        corps.innerHTML = '';
        [
          tuiles.length ? el('div', { class: 'sv-chiffres' }, tuiles) : null,
          courbes.length ? el('div', { class: 'sv-duo' }, courbes) : null,
          C.detail && visible('tableau', 'Production par jour') ? C.detail : null,
          !ms_.length || !visible('tableau', 'Heures machine') ? null : el('div', { class: 'sv-carte' }, [el('h2', {}, ['Heures machine']),
            el('p', { class: 'petit' }, ['Relevé du ' + jma(h && h.date) + ', comparé à celui du ' + jma(p && p.date) + '. Dernière colonne : depuis la dernière intervention notée dans « Suivi des pompes ».']),
            el('div', { class: 'sv-defile' }, [el('table', { class: 'sv-table' }, [
              el('thead', {}, [el('tr', {}, ['Machine', 'Compteur (h)', 'Faites (h)', 'Par jour (h)', 'Depuis interv. (h)'].map(function (t) { return el('th', {}, [t]); }))]),
              el('tbody', {}, ms_.map(function (r) { return el('tr', {}, [r.nom, fmt(r.compteur, D.cogeneration ? 0 : 2), fmt(r.faites), fmt(r.parJour, 1), fmt(r.depuis)].map(function (t) { return el('td', {}, [t]); })); }))])])])
        ].forEach(function (n) { if (n) corps.appendChild(n); });
        if (!corps.firstChild) corps.appendChild(el('div', { class: 'vide-msg' }, ['Rien n’est coché. Appuie sur « Choisir » pour afficher des valeurs.']));
        dessiner();
        }
      }
      function dessiner() { dessins.forEach(function (f) { f(); }); }
      var minuterie, largeur = window.innerWidth;
      function taille() {
        if (!vue.isConnected || !vue.querySelector('.sv')) { if (!vue.isConnected) window.removeEventListener('resize', taille); return; }
        if (window.innerWidth === largeur) return;
        largeur = window.innerWidth; clearTimeout(minuterie); minuterie = setTimeout(dessiner, 150);
      }
      window.addEventListener('resize', taille);
    }
  };
})();
