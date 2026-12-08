/* =====================================================================
   MODULE « KÄRCHER » — fiches machines + vignettes pièces
   - Vignettes produit des pièces (commande Schreiber n° 93895572 + hors devis)
   - Fiches machines : pièces associées via liste déroulante
   - Verrouillage + confirmation en 2 clics pour éviter les suppressions
   - Données gardées sur ce téléphone / PC (IndexedDB), pas de serveur
   ===================================================================== */
(function () {
  'use strict';
  var PM = window.PM;

  var PIECES = [
    { r: '2.113-008.0', img: 'icons/karcher/2.113-008.0.jpg', u: 22.50, n: 'Powerbuse TR 25° (043)', d: 'Buse jet plat 25°, calibre 043, filetage TR. Grand rendement de surface sur salissures tenaces.' },
    { r: '4.112-000.0', img: 'icons/karcher/4.112-000.0.jpg', u: 75.62, n: 'Lance TR 1050 mm', d: 'Lance haute pression inox, longueur 1050 mm, raccord TR.' },
    { r: '4.118-005.0', img: 'icons/karcher/4.118-005.0.jpg', u: 83.91, n: 'Pistolet EASY!Force Advanced', d: 'Pistolet haute pression qui utilise la force de recul du jet : gâchette sans effort de maintien.' },
    { r: '4.118-008.0', img: 'icons/karcher/4.118-008.0.jpg', u: 70.20, n: 'Régulateur Servo Control TR', d: 'Réglage pression / débit directement sur la lance. Pour HD/HDS de 750 à 1100 l/h.' },
    { r: '4.114-027.0', img: 'icons/karcher/4.114-027.0.jpg', u: 104.31, n: 'Rotabuse grande TR (050)', d: 'Buse rotative (« fraise à saleté »), calibre 050, pour encrassements très durs.' },
    { r: '2.113-009.0', img: 'icons/karcher/2.113-009.0.jpg', u: 22.50, n: 'Powerbuse TR 25° (047)', d: 'Buse jet plat 25°, calibre 047, filetage TR.' },
    { r: '4.112-011.0', img: 'icons/karcher/4.112-011.0.jpg', u: 16.21, n: 'Raccord de buse EASY!Lock', d: 'Nozzle connector : porte-buse à visser en bout de lance EASY!Lock.' },
    { r: '4.100-688.0', u: 22.50, n: 'Kit joints lances EASY!Lock', d: 'Seal kit : jeu de joints de rechange pour les raccords de lances EASY!Lock.', k: 'kit' },
    { r: '4.111-037.0', img: 'icons/karcher/4.111-037.0.jpg', u: 27.30, n: 'Adaptateur rallonge flexible 9 TR', d: 'Raccord pour mettre deux flexibles haute pression bout à bout.' },
    { r: '6.110-032.0', img: 'icons/karcher/6.110-032.0.jpg', u: 189.56, n: 'Flexible HP TR 20 m', d: 'Flexible haute pression 20 m, 315 bar, DN 8, raccords TR.' },
    { r: '2.880-001.0', img: 'icons/karcher/2.880-001.0.jpg', u: 6.60, n: 'Jeu de joints toriques EASY!Lock TR', d: 'Kit de 9 joints pour lances et flexibles TR EASY!Lock : joints toriques noirs + bagues d’appui jaunes.', k: 'kit', x: 'Hors devis', l: 'https://www.kaerchershop-schreiber.de/en/kaercher-ersatzteilsatz-dichtungen-tr.html' },
    { r: '4.111-031.0', img: 'icons/karcher/4.111-031.0.jpg', u: 43.33, n: 'Adaptateur 3 M22IG-TR22AG', d: 'Relie un ancien pistolet en M22 x 1,5 (femelle, repère noir) à une lance ou un Servo Control EASY!Lock TR22 (mâle, repère gris). 300 bar max, 155 °C.', x: 'Hors devis', l: 'https://www.kaercher.com/int/accessory/adapter-3-m22ig-tr22ag-41110310.html' },
    { r: 'furet-rotative', h: 'Buse de furet rotative', n: 'Buse de furet rotative', d: 'Tête tournante (bague laiton + joint torique) avec jets vers l’arrière : elle tire le flexible dans la canalisation et décape la paroi en tournant. Taraudage femelle, Ø 11,8 mm.', x: 'Hors devis', s: 'buse furet rotative débouchage canalisation nettoyeur haute pression', img: 'icons/karcher/furet-rotative.jpg' },
    { r: 'furet-fixe', h: 'Buse de furet fixe', n: 'Buse de furet fixe inox', d: 'Tête fixe en inox avec jets orientés vers l’arrière : elle fait avancer le flexible dans la canalisation pour la déboucher. Taraudage femelle, Ø 11,8 mm.', x: 'Hors devis', s: 'buse furet fixe inox débouchage canalisation nettoyeur haute pression', img: 'icons/karcher/furet-fixe.jpg' }
  ];

  var MACHINES_DEFAUT = [
    { n: 'Kärcher jaune — Metha de la Rotte', s: 'HD 10/25 S · réf. 1.286-101.0 · n° série 051302 · 1000 l/h · 250 bar', l: ['4.114-027.0', '2.113-009.0', '4.112-011.0', '4.112-000.0', '4.118-005.0', '4.118-008.0', '6.110-032.0', '4.111-031.0', '4.111-037.0', '2.880-001.0', 'furet-fixe', 'furet-rotative'] },
    { n: 'Kärcher — Arraincourt Biogaz', s: 'HD 10/25-4 S · réf. 1.286-913.0 · n° série 027212 · 2022 · 1000 l/h · 250 bar · buse 047', l: ['4.114-027.0', '2.113-009.0', '4.112-011.0', '4.112-000.0', '4.118-005.0', '4.118-008.0', '6.110-032.0', '4.111-037.0', '2.880-001.0', 'furet-fixe', 'furet-rotative'] },
    { n: 'Kärcher — Aire de lavage Biogaz', s: 'HDS 8/18-4 MX (eau chaude) · réf. 1.077-910.0 · n° série 010583 · 2017 · 800 l/h · 180 bar · buse 043', l: ['4.118-008.0', '2.113-008.0', '4.112-000.0', '4.118-005.0', '2.880-001.0', '4.112-011.0'] },
    { n: 'Kärcher - fumière', s: '', l: [] },
    { n: 'Kärcher — Aire de lavage Biogaz (2022)', s: 'HDS 8/18-4 MX (eau chaude) · réf. 1.077-910.0 · n° série 022482 · 2022 · 800 l/h · 180 bar · buse 043 (2.002-053.0)', l: [] }
  ];

  var CLE_ETAT = 'karcher_etat', CLE_PHOTOS = 'karcher_photos';

  var CSS = '' +
    /* même look que la page « Vignettes pièces Kärcher » : atelier jaune / noir, Barlow */
    'body[data-site="karcher"]{--kbg:#f4f4f1;--kcard:#fff;--kink:#111;--kmute:#5d5d5d;--kline:#d9d9d4;background:#f4f4f1!important;--accent:#c9a400}' +
    '@media (prefers-color-scheme:dark){body[data-site="karcher"]{--kbg:#141414;--kcard:#1f1f1f;--kink:#f1f1f1;--kmute:#a9a9a9;--kline:#383838;background:#141414!important}}' +
    'body.futur[data-site="karcher"]{--kbg:#141414;--kcard:#1f1f1f;--kink:#f1f1f1;--kmute:#a9a9a9;--kline:#383838;--neon:#ffe600;background:#141414!important}' +
    'body[data-site="karcher"]::before{display:none!important}' +
    'body[data-site="karcher"] .vue{max-width:1240px}' +
    '.kv-root{font-family:Barlow,system-ui,sans-serif;color:var(--kink)}' +
    '.kv-root h1,.kv-root h3,.kv-hd{font-family:"Barlow Condensed",Barlow,sans-serif}' +
    '.kv-top{background:#111;color:#fff;border-radius:14px;padding:18px 16px 16px;border-bottom:8px solid #ffe600;display:flex;flex-wrap:wrap;gap:12px 24px;align-items:end;justify-content:space-between;margin-bottom:14px}' +
    '.kv-top h1{margin:0;font-size:clamp(28px,5vw,42px);line-height:1.05;font-weight:700;color:#fff}' +
    '.kv-top p{margin:4px 0 0;color:#cfcfcf;font-size:14px}' +
    '.kv-barre{display:flex;flex-wrap:wrap;gap:8px}' +
    '.kv-barre button{min-height:44px;padding:0 16px;border-radius:8px;border:1px solid #444;background:#262626;color:#fff;font:600 15px Barlow,sans-serif;cursor:pointer}' +
    '.kv-barre button.on{background:#ffe600;color:#111;border-color:#ffe600}' +
    '.kv-aide{font-size:14px;color:var(--kmute);margin:0 0 14px}' +
    '.kv-aide b{color:var(--kink)}' +
    '.kv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}' +
    '.kv-vg{background:var(--kcard);color:var(--kink);border:1px solid var(--kline);border-radius:10px;overflow:hidden;display:flex;flex-direction:column;break-inside:avoid}' +
    '.kv-hd{background:#ffe600;color:#111;padding:8px 12px;font-weight:700;font-size:22px;line-height:1;letter-spacing:.02em}' +
    '.kv-ph{position:relative;aspect-ratio:4/3;background:#fafaf7;border-bottom:1px solid var(--kline);display:grid;place-items:center;color:#888;font-size:14px;text-align:center;cursor:pointer}' +
    '.kv-ph img{width:100%;height:100%;object-fit:contain;background:#fff}' +
    '.kv-ph.drag{outline:3px dashed #1a73e8;outline-offset:-6px}' +
    '.kv-ph .kv-rm{position:absolute;top:6px;right:6px}' +
    '.kv-bd{padding:10px 12px 12px;display:flex;flex-direction:column;gap:6px;flex:1}' +
    '.kv-bd h3{margin:0;font-size:21px;line-height:1.05;font-weight:700;color:var(--kink)}' +
    '.kv-ds{margin:0;font-size:14px;line-height:1.4;color:var(--kmute)}' +
    '.kv-tag{align-self:start;font-size:13px;font-weight:600;padding:2px 8px;border-radius:4px;border:1px dashed var(--kmute);color:var(--kmute)}' +
    '.kv-ft{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:8px;font-size:13px;color:var(--kmute)}' +
    '.kv-ft a{color:inherit;font-weight:600}' +
    '.kv-lk{display:flex;flex-direction:column;align-items:flex-end;gap:2px}' +
    '.kv-btn{min-height:36px;padding:0 12px;border-radius:8px;border:1px solid var(--kline);background:var(--kcard);color:var(--kink);font:600 14px Barlow,sans-serif;cursor:pointer}' +
    '.kv-btn.armed{background:#c62828;color:#fff;border-color:#c62828}' +
    '.kv-fiche{background:var(--kcard);border:1px solid var(--kline);border-radius:12px;overflow:hidden;margin-bottom:22px;break-after:page}' +
    '.kv-fh{background:#111;padding:14px 16px;border-bottom:6px solid #ffe600;display:flex;flex-wrap:wrap;gap:10px;align-items:center}' +
    '.kv-fh input{min-height:44px;border-radius:8px;border:1px solid #444;background:#262626;color:#fff;padding:0 12px}' +
    '.kv-fh input.kv-nom{flex:1 1 220px;font:700 20px "Barlow Condensed",Barlow,sans-serif;background:#ffe600;color:#111;border-color:#ffe600}' +
    '.kv-fh input.kv-nom:focus{outline:3px solid #fff;outline-offset:1px}' +
    '.kv-fh input.kv-inf{flex:1 1 220px;font:500 16px Barlow,sans-serif}' +
    '.kv-alloc{padding:12px 16px;border-bottom:1px solid var(--kline);display:flex;flex-wrap:wrap;gap:10px;align-items:center}' +
    '.kv-alloc select{flex:1 1 min(300px,100%);max-width:100%;min-height:44px;border-radius:8px;border:1px solid var(--kline);background:var(--kcard);color:var(--kink);padding:0 12px;font:16px Barlow,sans-serif}' +
    '.kv-alloc span{font-size:14px;color:var(--kmute)}' +
    '.kv-fiche .kv-grid{padding:14px 16px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}' +
    '.kv-fiche .kv-bd h3{font-size:18px}' +
    '.kv-add{width:100%;min-height:52px;font-size:16px;border:2px dashed #ffe600;margin-bottom:22px}' +
    '.kv-fh .kv-del{background:#262626;color:#fff;border-color:#444}' +
    '.kv-fc{display:flex;flex-direction:column;gap:6px}' +
    '.kv-imp{background:var(--kcard);border:2px solid #ffe600;border-radius:12px;padding:14px;margin-bottom:14px;font-size:14px}' +
    '.kv-imp p{margin:0 0 8px}' +
    '.kv-imp textarea{width:100%;height:90px;border-radius:8px;border:1px solid var(--kline);background:var(--kbg);color:var(--kink);padding:8px;font:12px monospace}' +
    '.kv-imp-act{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px;font-size:13px;color:var(--kmute)}' +
    '.kv-vide{padding:18px 16px;color:var(--kmute);font-size:15px;margin:0}' +
    '@media print{' +
    ' @page{size:A4;margin:10mm}' +
    ' body[data-site="karcher"]{background:#fff!important;--kcard:#fff;--kink:#111;--kmute:#444;--kline:#999}' +
    ' body[data-site="karcher"] .barre,body[data-site="karcher"] .toast,body[data-site="karcher"] .pm-maj,.kv-np{display:none!important}' +
    ' body[data-site="karcher"] .vue{max-width:none;padding:0}' +
    ' .kv-top{background:#fff;color:#111;padding:6px 0 8px;border-radius:0}.kv-top h1{color:#111;font-size:24px}.kv-top p{color:#444}' +
    ' .kv-grid{grid-template-columns:repeat(3,1fr)!important;gap:0!important}' +
    ' .kv-vg{border:1px dashed #999;border-radius:0}' +
    ' .kv-fiche{border:0}' +
    ' .kv-fh{background:#fff;padding:6px 0}' +
    ' .kv-fh input{background:#fff;color:#111;border:0;padding:0}' +
    ' .kv-hd,.kv-fh,.kv-top{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '}';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function eur(v) { return v.toFixed(2).replace('.', ',') + ' €'; }
  function piece(r) { return PIECES.filter(function (p) { return p.r === r; })[0]; }
  function recherche(p) { return 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(p.s || ('Kärcher ' + p.r)); }

  window.MODULES.karcher = {
    afficher: function (vue) {
      if (!document.getElementById('kv-css')) {
        var st = document.createElement('style'); st.id = 'kv-css'; st.textContent = CSS; document.head.appendChild(st);
        var ft = document.createElement('link'); ft.rel = 'stylesheet';
        ft.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap';
        document.head.appendChild(ft);
      }
      var E = null, photos = {}, cible = null, imp = false;
      var racine = document.createElement('div');
      racine.className = 'kv-root';
      vue.appendChild(racine);
      racine.innerHTML = '<p class="kv-aide">Chargement…</p>';

      Promise.all([PM.DB.get(CLE_ETAT), PM.DB.get(CLE_PHOTOS)]).then(function (r) {
        E = r[0] && Array.isArray(r[0].m) ? r[0] : { vue: 'f', lock: true, per: false, m: JSON.parse(JSON.stringify(MACHINES_DEFAUT)) };
        // v2 (08/12/2026) : pièces d'Alex sur les fiches encore vides + fiche « fumière »
        if (!E.v2) {
          MACHINES_DEFAUT.forEach(function (d) {
            var m = E.m.filter(function (x) { return x.n === d.n; })[0];
            if (m) { if (!(m.l || []).length) m.l = d.l.slice(); }
            else if (d.n === 'Kärcher - fumière') {
              var libre4 = E.m.filter(function (x) { return /^Kärcher \d+$/.test(x.n) && !x.s && !(x.l || []).length; })[0];
              if (libre4) libre4.n = d.n; else E.m.push({ n: d.n, s: '', l: [] });
            }
          });
          E.v2 = true; sauver();
        }
        // ajout de l'HDS 8/18-4 MX n° 022482 sur les appareils déjà remplis (place libre « Kärcher 4 » sinon en fin de liste)
        if (!E.m.some(function (m) { return /022482/.test(m.s || ''); })) {
          var nv = { n: 'Kärcher — Aire de lavage Biogaz (2022)', s: MACHINES_DEFAUT[4].s, l: [] };
          var libre = E.m.filter(function (m) { return /^Kärcher \d+$/.test(m.n) && !m.s && !(m.l || []).length; })[0];
          if (libre) { libre.n = nv.n; libre.s = nv.s; } else E.m.push(nv);
          sauver();
        }
        photos = r[1] && typeof r[1] === 'object' ? r[1] : {};
        dessiner();
      });

      function sauver() { PM.DB.set(CLE_ETAT, E); }
      function sauverPhotos() {
        PM.DB.set(CLE_PHOTOS, photos)['catch'](function () { PM.toast('⚠ Photo non enregistrée (mémoire pleine ?)'); });
      }

      function vignette(p, dansFiche, mi) {
        var ph = photos[p.r] || p.img || '';
        var perso = !!photos[p.r];
        return '<article class="kv-vg">' +
          '<div class="kv-hd">' + esc(p.h || p.r) + '</div>' +
          '<div class="kv-ph" tabindex="0" role="button" aria-label="Photo ' + esc(p.n) + '" data-r="' + esc(p.r) + '">' +
            (ph ? '<img alt="' + esc(p.n) + '" src="' + esc(ph) + '">' + (perso && !E.lock ? '<button class="kv-btn kv-rm kv-np" type="button" data-rm="' + esc(p.r) + '">Retirer</button>' : '')
                : '<div>' + (E.lock ? 'Pas de photo' : 'Toucher pour ajouter<br>la photo') + '</div>') +
          '</div>' +
          '<div class="kv-bd"><h3>' + esc(p.n) + '</h3>' + (p.x ? '<span class="kv-tag">' + esc(p.x) + '</span>' : '') +
            '<p class="kv-ds">' + esc(p.d) + '</p>' +
            '<div class="kv-ft"><span>' + (p.u ? eur(p.u) + ' HT / ' + (p.k || 'pièce') : '') + '</span>' +
            '<span class="kv-lk kv-np">' + (p.l ? '<a href="' + esc(p.l) + '" target="_blank" rel="noopener">Fiche produit ↗</a>' : '') +
            '<a href="' + recherche(p) + '" target="_blank" rel="noopener">Trouver la photo ↗</a></span></div>' +
          '</div></article>';
      }

      function dessiner() {
        var nbRef = PIECES.length;
        var h = '<header class="kv-top"><div><h1>Vignettes pièces Kärcher</h1>' +
          '<p>Commande n° 93895572 du 28/11/2026 — Kärcher Store Schreiber — ' + nbRef + ' pièces (dont hors devis)</p></div>' +
          '<div class="kv-barre kv-np" role="toolbar">' +
          '<button type="button" data-vue="f" class="' + (E.vue === 'f' ? 'on' : '') + '">Fiches machines</button>' +
          '<button type="button" data-vue="v" class="' + (E.vue === 'v' ? 'on' : '') + '">Vignettes</button>' +
          (E.vue === 'v' ? '<button type="button" data-act="per">' + (E.per ? '1 vignette par référence' : '1 vignette par pièce') + '</button>' : '') +
          '<button type="button" data-act="lock" class="' + (E.lock ? '' : 'on') + '">' + (E.lock ? 'Déverrouiller' : 'Verrouiller') + '</button>' +
          '<button type="button" data-act="print">Imprimer</button>' +
          '<button type="button" data-act="imp" class="' + (imp ? 'on' : '') + '">Importer</button></div></header>';
        if (imp) h += '<div class="kv-imp kv-np"><p><b>Reprendre ce que tu as saisi dans la page de vignettes</b><br>' +
          '1. Dans la page de vignettes : bouton « Exporter vers le portail » → « Copier le code ».<br>2. Colle le code ici puis touche « Importer ».</p>' +
          '<textarea id="kvImpTxt" placeholder="KARCHER1:{…}"></textarea>' +
          '<div class="kv-imp-act"><button class="kv-btn" type="button" data-act="impgo">Importer</button><span>Remplace les noms, infos et pièces des fiches, et ajoute les photos.</span></div></div>';
        h += '<p class="kv-aide kv-np">' + (E.lock
          ? 'Verrouillé : rien ne peut être retiré par erreur. Touche « Déverrouiller » pour associer des pièces, ajouter ou retirer des photos.'
          : 'Déverrouillé : chaque retrait demande une 2e touche de confirmation. Pense à reverrouiller quand tu as fini.') + '</p>';

        if (E.vue === 'v') {
          h += '<div class="kv-grid">' + PIECES.map(function (p) { return vignette(p); }).join('') + '</div>';
          if (E.per) h += '<p class="kv-aide kv-np" style="margin-top:12px">Astuce : pour imprimer plusieurs fois une vignette, imprime la fiche machine correspondante.</p>';
          h += '<p class="kv-aide kv-np" style="margin-top:12px">Prix HT de la commande Schreiber n° 93895572 du 28/11/2026 ; pièces « hors devis » : prix public ramené en HT.</p>';
        } else {
          h += E.m.map(function (m, mi) {
            var liste = m.l.map(piece).filter(Boolean);
            var libres = PIECES.filter(function (p) { return m.l.indexOf(p.r) < 0; });
            return '<section class="kv-fiche">' +
              '<div class="kv-fh"><input class="kv-nom" data-mn="' + mi + '" value="' + esc(m.n) + '" aria-label="Nom de la machine">' +
              '<input class="kv-inf" data-ms="' + mi + '" value="' + esc(m.s) + '" placeholder="Modèle / n° de série / emplacement" aria-label="Infos machine">' +
              (E.lock ? '' : '<button class="kv-btn kv-np kv-del" type="button" data-delm="' + mi + '">Supprimer la machine</button>') + '</div>' +
              (E.lock ? '' : '<div class="kv-alloc kv-np">' +
                (libres.length ? '<select data-sel="' + mi + '"><option value="">+ Associer une pièce à cette machine…</option>' +
                  libres.map(function (p) { return '<option value="' + esc(p.r) + '">' + esc(p.n) + (p.h ? '' : ' — ' + esc(p.r)) + '</option>'; }).join('') + '</select>' : '') +
                '<select data-cp="' + mi + '"><option value="">Copier les pièces de…</option>' +
                  E.m.map(function (o, oi) { return oi === mi ? '' : '<option value="' + oi + '">' + esc(o.n) + '</option>'; }).join('') + '</select>' +
                '<span>' + liste.length + ' pièce' + (liste.length > 1 ? 's' : '') + '</span></div>') +
              (liste.length
                ? '<div class="kv-grid">' + liste.map(function (p) {
                    return '<div class="kv-fc">' + vignette(p) + (E.lock ? '' : '<button class="kv-btn kv-np" type="button" data-un="' + mi + '" data-r="' + esc(p.r) + '">Retirer de la fiche</button>') + '</div>';
                  }).join('') + '</div>'
                : '<p class="kv-vide kv-np">Aucune pièce associée.' + (E.lock ? ' Touche « Déverrouiller » pour en ajouter.' : ' Choisis une pièce dans la liste ci-dessus.') + '</p>') +
              '</section>';
          }).join('');
          if (!E.lock) h += '<button class="kv-btn kv-np kv-add" type="button" data-act="addm">+ Ajouter une machine</button>';
        }
        racine.innerHTML = h;
      }

      function importer() {
        var txt = (document.getElementById('kvImpTxt') || {}).value || '';
        txt = txt.trim().replace(/^KARCHER1:/, '');
        var d;
        try { d = JSON.parse(txt); } catch (e) { PM.toast('Code non reconnu : recopie-le en entier depuis la page de vignettes.', 5000); return; }
        if (!d || !Array.isArray(d.m)) { PM.toast('Code incomplet.', 4000); return; }
        d.m.forEach(function (m, i) {
          if (!m) return;
          if (!E.m[i]) E.m[i] = { n: 'Kärcher ' + (i + 1), s: '', l: [] };
          if (m.n) E.m[i].n = String(m.n);
          if (typeof m.s === 'string') E.m[i].s = m.s;
          if (Array.isArray(m.l)) E.m[i].l = m.l.filter(function (r) { return !!piece(r); });
        });
        var np = 0;
        if (d.p && typeof d.p === 'object') Object.keys(d.p).forEach(function (r) {
          if (piece(r) && /^data:image\//.test(d.p[r])) { photos[r] = d.p[r]; np++; }
        });
        sauver(); sauverPhotos(); imp = false; E.vue = 'f'; dessiner();
        PM.toast('✓ Import terminé : ' + d.m.length + ' fiches, ' + np + ' photo(s).', 5000);
      }

      function armer(b) {
        if (b.classList.contains('armed')) return true;
        var t = b.textContent;
        b.classList.add('armed'); b.textContent = 'Confirmer ?';
        setTimeout(function () { if (b.isConnected) { b.classList.remove('armed'); b.textContent = t; } }, 3000);
        return false;
      }

      // ----- photos -----
      var choix = document.createElement('input');
      choix.type = 'file'; choix.accept = 'image/*';
      choix.addEventListener('change', function () { if (cible) poserPhoto(cible, choix.files[0]); choix.value = ''; });
      function poserPhoto(r, f) {
        if (!f || !/^image\//.test(f.type)) return;
        var fr = new FileReader();
        fr.onload = function () {
          var im = new Image();
          im.onload = function () {
            var k = Math.min(1, 480 / Math.max(im.width, im.height)), c = document.createElement('canvas');
            c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
            var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
            photos[r] = c.toDataURL('image/jpeg', 0.85); sauverPhotos(); dessiner();
          };
          im.src = fr.result;
        };
        fr.readAsDataURL(f);
      }

      racine.addEventListener('click', function (e) {
        var t = e.target;
        var b = t.closest('[data-vue]');
        if (b) { E.vue = b.getAttribute('data-vue'); sauver(); dessiner(); return; }
        b = t.closest('[data-act]');
        if (b) {
          var a = b.getAttribute('data-act');
          if (a === 'lock') { E.lock = !E.lock; sauver(); dessiner(); }
          else if (a === 'per') { E.per = !E.per; sauver(); dessiner(); }
          else if (a === 'addm') {
            E.m.push({ n: 'Kärcher ' + (E.m.length + 1), s: '', l: [] }); sauver(); dessiner();
            var ins = racine.querySelectorAll('.kv-nom'); if (ins.length) { ins[ins.length - 1].focus(); ins[ins.length - 1].select(); }
          }
          else if (a === 'imp') { imp = !imp; dessiner(); }
          else if (a === 'impgo') { if (!armer(b)) return; importer(); }
          else if (a === 'print') { try { window.print(); } catch (er) { PM.toast('Impression indisponible ici'); } }
          return;
        }
        b = t.closest('[data-rm]');
        if (b) { e.stopPropagation(); if (!armer(b)) return; delete photos[b.getAttribute('data-rm')]; sauverPhotos(); dessiner(); return; }
        b = t.closest('[data-delm]');
        if (b) { if (!armer(b)) return; E.m.splice(+b.getAttribute('data-delm'), 1); sauver(); dessiner(); PM.toast('Machine supprimée'); return; }
        b = t.closest('[data-un]');
        if (b) { if (!armer(b)) return; var m = E.m[+b.getAttribute('data-un')], r = b.getAttribute('data-r'); m.l = m.l.filter(function (x) { return x !== r; }); sauver(); dessiner(); return; }
        if (t.closest('a')) return;
        b = t.closest('.kv-ph');
        if (b && !E.lock) { cible = b.getAttribute('data-r'); choix.click(); }
      });
      racine.addEventListener('change', function (e) {
        var t = e.target, v = t.value;
        if (t.hasAttribute('data-sel') && v) {
          var m = E.m[+t.getAttribute('data-sel')]; if (m.l.indexOf(v) < 0) m.l.push(v); sauver(); dessiner();
        } else if (t.hasAttribute('data-cp') && v !== '') {
          var d = E.m[+t.getAttribute('data-cp')];
          E.m[+v].l.forEach(function (r) { if (d.l.indexOf(r) < 0) d.l.push(r); }); sauver(); dessiner();
          PM.toast('Pièces copiées');
        }
      });
      racine.addEventListener('input', function (e) {
        var t = e.target;
        if (t.hasAttribute('data-mn')) { E.m[+t.getAttribute('data-mn')].n = t.value; sauver(); }
        if (t.hasAttribute('data-ms')) { E.m[+t.getAttribute('data-ms')].s = t.value; sauver(); }
      });
      racine.addEventListener('dragover', function (e) { var p = e.target.closest('.kv-ph'); if (p && !E.lock) { e.preventDefault(); p.classList.add('drag'); } });
      racine.addEventListener('dragleave', function (e) { var p = e.target.closest('.kv-ph'); if (p) p.classList.remove('drag'); });
      racine.addEventListener('drop', function (e) { var p = e.target.closest('.kv-ph'); if (p) { e.preventDefault(); if (!E.lock) poserPhoto(p.getAttribute('data-r'), e.dataTransfer.files[0]); } });
      racine.addEventListener('paste', function (e) {
        var p = document.activeElement && document.activeElement.closest && document.activeElement.closest('.kv-ph');
        if (!p || E.lock) return;
        var items = (e.clipboardData && e.clipboardData.items) || [];
        for (var i = 0; i < items.length; i++) if (/^image\//.test(items[i].type)) { e.preventDefault(); poserPhoto(p.getAttribute('data-r'), items[i].getAsFile()); return; }
      });
    }
  };
})();
