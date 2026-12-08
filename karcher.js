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
    { r: '2.113-008.0', u: 22.50, n: 'Powerbuse TR 25° (043)', d: 'Buse jet plat 25°, calibre 043, filetage TR. Grand rendement de surface sur salissures tenaces.' },
    { r: '4.112-000.0', u: 75.62, n: 'Lance TR 1050 mm', d: 'Lance haute pression inox, longueur 1050 mm, raccord TR.' },
    { r: '4.118-005.0', u: 83.91, n: 'Pistolet EASY!Force Advanced', d: 'Pistolet haute pression qui utilise la force de recul du jet : gâchette sans effort de maintien.' },
    { r: '4.118-008.0', u: 70.20, n: 'Régulateur Servo Control TR', d: 'Réglage pression / débit directement sur la lance. Pour HD/HDS de 750 à 1100 l/h.' },
    { r: '4.114-027.0', u: 104.31, n: 'Rotabuse grande TR (050)', d: 'Buse rotative (« fraise à saleté »), calibre 050, pour encrassements très durs.' },
    { r: '2.113-009.0', u: 22.50, n: 'Powerbuse TR 25° (047)', d: 'Buse jet plat 25°, calibre 047, filetage TR.' },
    { r: '4.112-011.0', u: 16.21, n: 'Raccord de buse EASY!Lock', d: 'Nozzle connector : porte-buse à visser en bout de lance EASY!Lock.' },
    { r: '4.100-688.0', u: 22.50, n: 'Kit joints lances EASY!Lock', d: 'Seal kit : jeu de joints de rechange pour les raccords de lances EASY!Lock.', k: 'kit' },
    { r: '4.111-037.0', u: 27.30, n: 'Adaptateur rallonge flexible 9 TR', d: 'Raccord pour mettre deux flexibles haute pression bout à bout.' },
    { r: '6.110-032.0', u: 189.56, n: 'Flexible HP TR 20 m', d: 'Flexible haute pression 20 m, 315 bar, DN 8, raccords TR.' },
    { r: '2.880-001.0', u: 6.60, n: 'Jeu de joints toriques EASY!Lock TR', d: 'Kit de 9 joints pour lances et flexibles TR EASY!Lock : joints toriques noirs + bagues d’appui jaunes.', k: 'kit', x: 'Hors devis', l: 'https://www.kaerchershop-schreiber.de/en/kaercher-ersatzteilsatz-dichtungen-tr.html' },
    { r: '4.111-031.0', u: 43.33, n: 'Adaptateur 3 M22IG-TR22AG', d: 'Relie un ancien pistolet en M22 x 1,5 (femelle, repère noir) à une lance ou un Servo Control EASY!Lock TR22 (mâle, repère gris). 300 bar max, 155 °C.', x: 'Hors devis', l: 'https://www.kaercher.com/int/accessory/adapter-3-m22ig-tr22ag-41110310.html' },
    { r: 'furet-rotative', h: 'Buse de furet rotative', n: 'Buse de furet rotative', d: 'Tête tournante (bague laiton + joint torique) avec jets vers l’arrière : elle tire le flexible dans la canalisation et décape la paroi en tournant. Taraudage femelle, Ø 11,8 mm.', x: 'Hors devis', s: 'buse furet rotative débouchage canalisation nettoyeur haute pression', img: 'icons/karcher/furet-rotative.jpg' },
    { r: 'furet-fixe', h: 'Buse de furet fixe', n: 'Buse de furet fixe inox', d: 'Tête fixe en inox avec jets orientés vers l’arrière : elle fait avancer le flexible dans la canalisation pour la déboucher. Taraudage femelle, Ø 11,8 mm.', x: 'Hors devis', s: 'buse furet fixe inox débouchage canalisation nettoyeur haute pression', img: 'icons/karcher/furet-fixe.jpg' }
  ];

  var MACHINES_DEFAUT = [
    { n: 'Kärcher jaune — Metha de la Rotte', s: 'HD 10/25 S · réf. 1.286-101.0 · n° série 051302 · 1000 l/h · 250 bar', l: [] },
    { n: 'Kärcher — Arraincourt Biogaz', s: 'HD 10/25-4 S · réf. 1.286-913.0 · n° série 027212 · 2022 · 1000 l/h · 250 bar · buse 047', l: [] },
    { n: 'Kärcher — Aire de lavage Biogaz', s: 'HDS 8/18-4 MX (eau chaude) · réf. 1.077-910.0 · n° série 010583 · 2017 · 800 l/h · 180 bar · buse 043', l: [] },
    { n: 'Kärcher 4', s: '', l: [] }
  ];

  var CLE_ETAT = 'karcher_etat', CLE_PHOTOS = 'karcher_photos';

  var CSS = '' +
    'body[data-site="karcher"]{--accent:#c9a400}' +
    'body.futur[data-site="karcher"]{--neon:#ffe600;--accent:#ffe600}' +
    '.kv-barre{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}' +
    '.kv-barre button{min-height:42px;padding:0 14px;border-radius:12px;border:1px solid var(--bord);background:var(--surface);color:var(--texte);font:inherit;font-weight:650;font-size:14px}' +
    '.kv-barre button.on{background:#ffe600;color:#111;border-color:#ffe600}' +
    '.kv-aide{font-size:13px;color:var(--texte-2);margin:0 0 14px}' +
    '.kv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}' +
    '.kv-vg{background:#fff;color:#111;border:1px solid #d9d9d4;border-radius:12px;overflow:hidden;display:flex;flex-direction:column;break-inside:avoid}' +
    '.kv-hd{background:#ffe600;color:#111;padding:8px 12px;font:800 20px/1.1 "Saira Extra Condensed","Space Grotesk",sans-serif;letter-spacing:.02em}' +
    '.kv-ph{position:relative;aspect-ratio:4/3;background:#fafaf7;border-bottom:1px solid #e3e3de;display:grid;place-items:center;color:#777;font-size:13px;text-align:center;cursor:pointer}' +
    '.kv-ph img{width:100%;height:100%;object-fit:contain;background:#fff}' +
    '.kv-ph.drag{outline:3px dashed #1a73e8;outline-offset:-6px}' +
    '.kv-ph .kv-rm{position:absolute;top:6px;right:6px}' +
    '.kv-bd{padding:10px 12px 12px;display:flex;flex-direction:column;gap:6px;flex:1}' +
    '.kv-bd h3{margin:0;font-size:17px;line-height:1.2;color:#111}' +
    '.kv-ds{margin:0;font-size:13px;line-height:1.4;color:#555}' +
    '.kv-tag{align-self:start;font-size:12px;font-weight:650;padding:2px 8px;border-radius:4px;border:1px dashed #888;color:#666}' +
    '.kv-ft{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:8px;font-size:12px;color:#666}' +
    '.kv-ft a{color:#444;font-weight:650}' +
    '.kv-lk{display:flex;flex-direction:column;align-items:flex-end;gap:2px}' +
    '.kv-btn{min-height:34px;padding:0 10px;border-radius:8px;border:1px solid #ccc;background:#fff;color:#444;font:inherit;font-size:13px;font-weight:600}' +
    '.kv-btn.armed{background:#c62828;color:#fff;border-color:#c62828}' +
    '.kv-fiche{background:var(--surface);border:1px solid var(--bord);border-radius:16px;overflow:hidden;margin-bottom:18px;break-after:page}' +
    '.kv-fh{background:#111;padding:12px;border-bottom:5px solid #ffe600;display:grid;gap:8px}' +
    '.kv-fh input{min-height:42px;border-radius:10px;border:1px solid #444;background:#222;color:#fff;padding:0 12px;font:inherit}' +
    '.kv-fh input.kv-nom{font-size:19px;font-weight:700}' +
    '.kv-fh input.kv-inf{font-size:14px}' +
    '.kv-alloc{padding:12px;border-bottom:1px solid var(--bord);display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.kv-alloc select{flex:1 1 260px;min-height:44px;border-radius:10px;border:1px solid var(--bord);background:var(--surface);color:var(--texte);padding:0 10px;font:inherit;font-size:15px}' +
    '.kv-alloc span{font-size:13px;color:var(--texte-2)}' +
    '.kv-fiche .kv-grid{padding:12px}' +
    '.kv-fc{display:flex;flex-direction:column;gap:6px}' +
    '.kv-imp{background:var(--surface);border:2px solid #ffe600;border-radius:14px;padding:12px;margin-bottom:14px;font-size:14px}' +
    '.kv-imp p{margin:0 0 8px}' +
    '.kv-imp textarea{width:100%;height:90px;border-radius:10px;border:1px solid var(--bord);background:var(--surface-2);color:var(--texte);padding:8px;font:12px monospace}' +
    '.kv-imp-act{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px;font-size:12px;color:var(--texte-2)}' +
    '.kv-vide{padding:14px 12px;color:var(--texte-2);font-size:14px;margin:0}' +
    '@media print{' +
    ' @page{size:A4;margin:10mm}' +
    ' body[data-site="karcher"]{background:#fff!important}' +
    ' body[data-site="karcher"]::before,body[data-site="karcher"] .barre,body[data-site="karcher"] .toast,body[data-site="karcher"] .pm-maj,.kv-np{display:none!important}' +
    ' body[data-site="karcher"] .vue{max-width:none;padding:0}' +
    ' .kv-grid{grid-template-columns:repeat(3,1fr)!important;gap:0!important}' +
    ' .kv-vg{border:1px dashed #999;border-radius:0}' +
    ' .kv-fiche{border:0;background:#fff}' +
    ' .kv-fh{background:#fff;padding:4px 0}' +
    ' .kv-fh input{background:#fff;color:#111;border:0;padding:0}' +
    ' .kv-hd,.kv-fh{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '}';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function eur(v) { return v.toFixed(2).replace('.', ',') + ' €'; }
  function piece(r) { return PIECES.filter(function (p) { return p.r === r; })[0]; }
  function recherche(p) { return 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(p.s || ('Kärcher ' + p.r)); }

  window.MODULES.karcher = {
    afficher: function (vue) {
      if (!document.getElementById('kv-css')) {
        var st = document.createElement('style'); st.id = 'kv-css'; st.textContent = CSS; document.head.appendChild(st);
      }
      var E = null, photos = {}, cible = null, imp = false;
      var racine = document.createElement('div');
      vue.appendChild(racine);
      racine.innerHTML = '<p class="kv-aide">Chargement…</p>';

      Promise.all([PM.DB.get(CLE_ETAT), PM.DB.get(CLE_PHOTOS)]).then(function (r) {
        E = r[0] && Array.isArray(r[0].m) ? r[0] : { vue: 'f', lock: true, per: false, m: JSON.parse(JSON.stringify(MACHINES_DEFAUT)) };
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
        var h = '<div class="kv-barre kv-np">' +
          '<button type="button" data-vue="f" class="' + (E.vue === 'f' ? 'on' : '') + '">Fiches machines</button>' +
          '<button type="button" data-vue="v" class="' + (E.vue === 'v' ? 'on' : '') + '">Vignettes</button>' +
          (E.vue === 'v' ? '<button type="button" data-act="per">' + (E.per ? '1 vignette par référence' : '1 vignette par pièce') + '</button>' : '') +
          '<button type="button" data-act="lock" class="' + (E.lock ? '' : 'on') + '">' + (E.lock ? 'Déverrouiller' : 'Verrouiller') + '</button>' +
          '<button type="button" data-act="print">Imprimer</button>' +
          '<button type="button" data-act="imp" class="' + (imp ? 'on' : '') + '">Importer</button></div>';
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
              '<input class="kv-inf" data-ms="' + mi + '" value="' + esc(m.s) + '" placeholder="Modèle / n° de série / emplacement" aria-label="Infos machine"></div>' +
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
          else if (a === 'imp') { imp = !imp; dessiner(); }
          else if (a === 'impgo') { if (!armer(b)) return; importer(); }
          else if (a === 'print') { try { window.print(); } catch (er) { PM.toast('Impression indisponible ici'); } }
          return;
        }
        b = t.closest('[data-rm]');
        if (b) { e.stopPropagation(); if (!armer(b)) return; delete photos[b.getAttribute('data-rm')]; sauverPhotos(); dessiner(); return; }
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
