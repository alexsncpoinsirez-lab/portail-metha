/* =====================================================================
   MODES OPÉRATOIRES — un dossier par site, une carte par mode opératoire.
   Pour en ajouter un :
   1. déposer la vidéo (.mp4) et son image (.jpg) dans le dossier « videos » ;
   2. la décrire dans VIDEOS (etapes : [seconde dans la vidéo, titre, détail]) ;
   3. ajouter une ligne { id, titre, video, machine, note } dans le dossier du ou des sites (DOSSIERS).
   ===================================================================== */
(function () {
  window.MODULES = window.MODULES || {};

  var VIDEOS = {
    'bauer-1': {
      resume: 'La vis sans fin reste en place. On sort la grille, on la nettoie, on la remet.',
      duree: '2\u00a0min\u00a029', video: 'videos/bauer-cas-1.mp4', image: 'videos/bauer-cas-1.jpg',
      etapes: [
        [0, "Cas 1 : nettoyage courant, vis en place", "Séparateur vidé, pompe et interrupteur général coupés et cadenassés."],
        [8.6, "1. Retirer les plaques latérales", "Ouvrir les 3 attaches de chaque côté, puis lever la plaque."],
        [14.8, "2. Premier nettoyage par les côtés", "Décoller le plus gros au Karcher. Protéger le moteur et l’armoire électrique."],
        [20.4, "3. Déposer les masses et la platine inox", "Retirer les 4 masses, dévisser les 6 écrous, puis tirer la platine. Attention au poids."],
        [28.1, "4. Sortir la grille, la vis reste en place", "Retirer le cabochon, puis tirer la grille bien droit. Ne jamais frapper dessus."],
        [36.3, "4 bis. Méta 2 (S855) : 2 grilles", "La petite grille sort en premier."],
        [41.0, "4 bis. Méta 2 (S855) : 2 grilles", "La grande grille sort ensuite."],
        [44.5, "5. Passer la grille au Karcher", "Dedans et dehors, jusqu’à déboucher toutes les fentes. Lunettes ou visière, gants."],
        [50.2, "6. Nettoyer les conduits d’écoulement", "Sous le séparateur. L’eau doit partir franchement, sans remonter."],
        [55.5, "6 bis. Méta 2 (S855) : 2 conduits", "Nettoyer aussi le conduit sous la rallonge."],
        [60.7, "7. Vérifier les profilés téflon des rails", "Changement de type de grille : changer aussi les profilés de tous ses rails."],
        [73.4, "8. Remettre la grille, puis le cabochon", "Triangle en haut. Bons profilés (G ou T). Si elle est dure : voir le cas 2."],
        [81.6, "9. Remonter la platine et les masses", "Remettre la platine, serrer les 6 écrous, puis raccrocher les masses."],
        [87.2, "10. Contrôler que la grille bouge", "Elle doit bouger légèrement. Bloquée : redémonter."],
        [95.6, "11. Refermer les plaques latérales", "Vérifier le joint, poser la plaque, fermer les 3 attaches de chaque côté."],
        [99.7, "La grille est dure ? Passer au cas 2", "Oui : ne pas forcer, démonter la vis. Non : continuer."],
        [108.8, "12. Faire le bouchon de paille", "Ouvrir la trappe du bout, bien tasser la paille jusqu’à la vis, puis refermer."],
        [116.0, "13. Déconsigner et redémarrer", "Remplir avant de lancer la vis, puis pomper par à-coups de 1 à 2 s jusqu’au bouchon."],
        [121.6, "14. Régler la pompe digestat : 1 m dans le trop-plein", "Trop haut : ralentir la pompe. Trop bas : accélérer."],
        [134.5, "15. Régler les vis de raclage", "Séparateur en marche : visser jusqu’au contact, revenir de 30°, bloquer."]
      ]
    },
    'bauer-2': {
      resume: 'On démonte la vis, on nettoie les rails, on contrôle la plaque d’usure et la bague téflon.',
      duree: '2\u00a0min\u00a044', video: 'videos/bauer-cas-2.mp4', image: 'videos/bauer-cas-2.jpg',
      etapes: [
        [0, "Cas 2 : la grille est dure à déplacer", "Démonter la vis et nettoyer les rails. Machine toujours consignée."],
        [8.7, "La grille accroche dans ses rails", "Ne pas forcer, ne pas frapper : la ressortir. Plaques et platine déjà déposées."],
        [14.6, "1. Sortir la vis sans fin", "Dévisser la grande vis centrale, desserrer les vis de raclage, puis tirer la vis."],
        [21.1, "2. Gratter tous les rails au tournevis", "Lame bien à plat, sans entamer les profilés plastique. Méta 1 : 3 rails. Méta 2 : 6 rails."],
        [29.6, "3. Nettoyer le nez du motoréducteur et le fond", "Le nez, les clavettes et la face d’appui doivent être parfaitement propres."],
        [34.6, "4. Rincer les conduits d’écoulement", "Méta 1 : 1 conduit. Méta 2 : 2 conduits. L’eau doit partir franchement."],
        [39.9, "5. Contrôler la plaque d’usure", "Autour du nez du motoréducteur. La bague téflon de la vis frotte dessus."],
        [51.2, "6. Contrôler la bague téflon, au bout de la vis", "Mesurer son épaisseur et comparer avec une bague neuve. Contrôler aussi les cales."],
        [58.7, "6 bis. La bague doit dépasser de son guide", "Trop fine ou au ras du guide : remplacer le kit téflon."],
        [70.6, "7. Remonter la vis sans fin", "Aligner les clavettes avec les rainures, sans cogner, puis pousser à fond."],
        [77.2, "8. Serrer la grande vis centrale à 20 m.kg", "Soit 200 Nm, à la clé dynamométrique."],
        [82.5, "9. Contrôler que le nez de la vis tourne rond", "Comparateur : 1 mm maximum. Personne à portée pendant la rotation, puis reconsigner."],
        [87.0, "10. Vérifier les profilés téflon des rails", "Changement de type de grille : changer aussi les profilés de tous ses rails."],
        [99.7, "11. Remettre la grille, puis le cabochon", "Triangle en haut. Bons profilés (G ou T). Elle doit coulisser librement."],
        [106.1, "12. Remonter la platine et les masses", "Remettre la platine, serrer les 6 écrous, puis raccrocher les masses."],
        [111.7, "13. Contrôler que la grille bouge", "Elle doit bouger légèrement. Bloquée : redémonter."],
        [120.1, "14. Refermer les plaques latérales", "Vérifier le joint, poser la plaque, fermer les 3 attaches de chaque côté."],
        [124.0, "15. Faire le bouchon de paille", "Ouvrir la trappe du bout, bien tasser la paille jusqu’à la vis, puis refermer."],
        [131.1, "16. Déconsigner et redémarrer", "Remplir avant de lancer la vis, puis pomper par à-coups de 1 à 2 s jusqu’au bouchon."],
        [136.8, "17. Régler la pompe digestat : 1 m dans le trop-plein", "Trop haut : ralentir la pompe. Trop bas : accélérer."],
        [149.6, "18. Régler les vis de raclage", "Séparateur en marche : visser jusqu’au contact, revenir de 30°, bloquer."]
      ]
    }
  };

  // id = même id que le site dans config.js (nom et couleur repris de là)
  var DOSSIERS = [
    { id: 'rotte', modes: [
      { id: 'separateur-cas-1', titre: 'Nettoyage séparateur cas 1', video: 'bauer-1', machine: 'Séparateur Bauer S655', sans: /Méta 2/ },
      { id: 'separateur-cas-2', titre: 'Nettoyage séparateur cas 2', video: 'bauer-2', machine: 'Séparateur Bauer S655' }
    ] },
    { id: 'arraincourt', modes: [
      { id: 'separateur-cas-1', titre: 'Nettoyage séparateur cas 1', video: 'bauer-1', machine: 'Séparateur Bauer S855',
        note: 'Sur cette machine : 2 grilles et 2 conduits d’écoulement. Sortir la petite grille d’abord, la grande ensuite. Au remontage, la grande en premier.' },
      { id: 'separateur-cas-2', titre: 'Nettoyage séparateur cas 2', video: 'bauer-2', machine: 'Séparateur Bauer S855',
        note: 'Sur cette machine : 2 grilles, 6 rails à gratter (3 au fond, 3 dans la rallonge) et 2 conduits d’écoulement.' }
    ] }
  ];

  var CSS = '' +
    '.mo-consigne{background:var(--alerte-fond);border-left:5px solid var(--alerte);border-radius:10px;padding:10px 14px;margin:0 0 16px;font-size:15px}' +
    '.mo-liste{display:grid;gap:12px}' +
    '.mo-fiche{display:flex;align-items:center;gap:14px;width:100%;min-height:76px;padding:14px 16px;text-align:left;background:var(--surface);color:var(--texte);border:1px solid var(--bord);border-left:5px solid var(--n);border-radius:var(--rayon);box-shadow:var(--ombre)}' +
    '.mo-fiche:active{transform:scale(.985)}.mo-fiche svg{flex:0 0 auto;color:var(--n)}' +
    'body:not(.futur) .mo-fiche{border-left-color:var(--c)}body:not(.futur) .mo-fiche svg{color:var(--c)}' +
    '.mo-fiche b{flex:1;font-size:18px;line-height:1.25}' +
    '.mo-note{background:var(--surface-2);border-radius:10px;padding:10px 12px}' +
    '.mo-carte{max-width:820px;margin:0 auto}' +
    '.mo-carte{background:var(--surface);color:var(--texte);border:1px solid var(--bord);border-radius:var(--rayon);overflow:hidden;box-shadow:var(--ombre)}' +
    '.mo-carte video{display:block;width:100%;aspect-ratio:16/9;background:#000}' +
    '.mo-corps{padding:12px 14px 14px}' +
    '.mo-machine{font-size:13px;color:var(--texte-2)}' +
    '.mo-corps h2{margin:2px 0 4px;font-size:20px;line-height:1.2}' +
    '.mo-corps p{margin:0 0 10px;font-size:15px}' +
    '.mo-corps summary{min-height:44px;display:flex;align-items:center;font-weight:600;cursor:pointer}' +
    '.mo-corps summary::before{content:"▸";margin-right:8px}.mo-corps details[open] summary::before{content:"▾"}' +
    '.mo-etape{display:flex;gap:10px;width:100%;min-height:48px;padding:8px 6px;border:0;border-top:1px solid var(--bord);background:transparent;text-align:left}' +
    '.mo-etape.actif{background:var(--surface-2);box-shadow:inset 4px 0 0 var(--accent)}' +
    '.mo-etape .t{flex:0 0 40px;font-size:13px;color:var(--texte-2);font-variant-numeric:tabular-nums;padding-top:2px}' +
    '.mo-etape b{display:block;font-size:15px}.mo-etape small{display:block;font-size:13.5px;color:var(--texte-2)}';

  function mmss(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function noeud(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt) n.textContent = txt; return n; }

  function carte(o) {
    var m = VIDEOS[o.video];
    var etapes = m.etapes.filter(function (e) { return !(o.sans && o.sans.test(e[1])); }); // sans : étapes d'un autre site, à ne pas lister
    var c = noeud('article', 'mo-carte');
    var v = noeud('video'); v.controls = true; v.preload = 'none'; v.poster = m.image; v.src = m.video;
    v.setAttribute('playsinline', ''); v.setAttribute('aria-label', o.titre);
    v.addEventListener('error', function () { PM.toast(navigator.onLine === false ? 'Pas de réseau : la vidéo a besoin d’internet' : 'La vidéo n’a pas pu être lue'); });
    c.appendChild(v);

    var b = noeud('div', 'mo-corps');
    b.appendChild(noeud('div', 'mo-machine', o.machine));
    b.appendChild(noeud('h2', '', o.titre));
    b.appendChild(noeud('p', '', m.resume + ' (' + m.duree + ')'));
    if (o.note) b.appendChild(noeud('p', 'mo-note', o.note));
    var d = noeud('details'); d.open = true; d.appendChild(noeud('summary', '', 'Étapes (toucher pour y aller)'));
    var boutons = etapes.map(function (e) {
      var l = noeud('button', 'mo-etape'); l.type = 'button';
      l.appendChild(noeud('span', 't', mmss(e[0])));
      var x = noeud('span'); x.appendChild(noeud('b', '', e[1])); x.appendChild(noeud('small', '', e[2])); l.appendChild(x);
      l.onclick = function () {
        function aller() { v.currentTime = e[0]; }
        if (v.readyState >= 1) aller(); else v.addEventListener('loadedmetadata', aller, { once: true });
        var p = v.play(); if (p && p['catch']) p['catch'](function () {});
        v.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      d.appendChild(l); return l;
    });
    v.addEventListener('timeupdate', function () {
      var k = -1; etapes.forEach(function (e, i) { if (v.currentTime >= e[0] - .05) k = i; });
      boutons.forEach(function (l, i) { l.classList.toggle('actif', i === k); });
    });
    b.appendChild(d); c.appendChild(b);
    return c;
  }

  function trouver(liste, id) { return liste.filter(function (x) { return x.id === id; })[0]; }

  // Titre du haut + bouton retour vers l'écran précédent (accueil <- dossiers <- liste <- vidéo)
  function haut(titre, sous, retour) {
    PM.$('#titre').textContent = titre; PM.$('#sousTitre').textContent = sous;
    PM.$('#btnRetour').onclick = function () { location.hash = retour; };
    document.title = titre + ' · Portail Métha';
  }

  window.MODULES.modes = {
    afficher: function (vue, ctx) {
      if (!document.getElementById('mo-css')) { var st = noeud('style'); st.id = 'mo-css'; st.textContent = CSS; document.head.appendChild(st); }
      var base = '#outil/' + ctx.outil.id, p = ctx.params || [];
      function infos(d) { return trouver(window.PORTAIL_CONFIG.sites, d.id) || { nom: d.id, couleur: '#0f6b6b', neon: '#3fe0d0' }; }
      var dossier = trouver(DOSSIERS, p[0]);

      // 1. Les dossiers (un par site)
      if (!dossier) {
        var g = noeud('div', 'sites');
        DOSSIERS.forEach(function (d, i) {
          var s = infos(d), b = noeud('button', 'carte-site'); b.type = 'button';
          b.setAttribute('style', '--c:' + s.couleur + ';--n:' + (s.neon || s.couleur) + ';--i:' + i);
          b.appendChild(PM.icone('dossier', 34));
          b.appendChild(noeud('div', 'nom', s.nom));
          b.appendChild(noeud('div', 'info', d.modes.length + ' mode' + (d.modes.length > 1 ? 's opératoires' : ' opératoire')));
          b.onclick = function () { location.hash = base + '/' + d.id; };
          g.appendChild(b);
        });
        vue.appendChild(g);
        return;
      }

      var site = infos(dossier), mode = trouver(dossier.modes, p[1]);

      // 2. Les cartes du dossier : le titre seulement
      if (!mode) {
        haut(site.nom, 'Modes opératoires', base);
        var l = noeud('div', 'mo-liste');
        dossier.modes.forEach(function (m) {
          var b = noeud('button', 'mo-fiche'); b.type = 'button';
          b.setAttribute('style', '--c:' + site.couleur + ';--n:' + (site.neon || site.couleur));
          b.appendChild(PM.icone('modes', 28)); b.appendChild(noeud('b', '', m.titre)); b.appendChild(PM.icone('fleche', 20));
          b.onclick = function () { location.hash = base + '/' + dossier.id + '/' + m.id; };
          l.appendChild(b);
        });
        vue.appendChild(l);
        return;
      }

      // 3. La vidéo et ses étapes
      haut(mode.titre, site.nom, base + '/' + dossier.id);
      vue.appendChild(noeud('div', 'mo-consigne', 'Avant toute intervention : interrupteur général et pompe coupés et cadenassés, détecteur de gaz porté.'));
      vue.appendChild(carte(mode));
    }
  };
})();
