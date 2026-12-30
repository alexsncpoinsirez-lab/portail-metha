/* =====================================================================
   CONFIGURATION DU PORTAIL — c'est le SEUL fichier à modifier
   pour ajouter / retirer / déplacer un outil.

   type: 'interne' -> outil intégré à la nouvelle appli (rapide, hors ligne)
   type: 'lien'    -> ouvre l'ancienne appli Apps Script (colle son URL /exec)
   Chaque site a SON serveur (apiUrl + clé) : les données d'un site ne vont
   jamais vers le serveur d'un autre site.
   Si url est vide, la carte s'affiche « Lien à renseigner ».
   ===================================================================== */
var PORTAIL_CONFIG = {
  versionConfig: 2,

  sites: [
    {
      id: 'rotte',
      nom: 'Métha de la Rotte',
      sousTitre: 'Univers Metha de la Rotte',
      couleur: '#2f7d4f',
      neon: '#22e3a1',      // couleur du thème futuriste
      // SÉCURITÉ : coller ici l'adresse /exec du serveur du site. Une fois remplie, elle est
      // utilisée sur TOUS les téléphones et un lien de configuration ne peut plus la changer
      // (il n'apporte plus que la clé). Vide = adresse à saisir dans Réglages.
      apiUrl: 'https://script.google.com/macros/s/AKfycbyBXfDFzyIUcc2DepkrldDLKmVyswz1gTgRB8FbumV5--XH2E5_BiAEAX4qxpkPoMm5/exec',
      outils: [
        { id: 'suivi-rotte', nom: 'Tableau de bord', description: 'Cogénération, biogaz, incorporation et heures machine : courbes du relevé quotidien', icone: 'courbes', type: 'interne', module: 'suivi' },
        { id: 'carnet-rotte', nom: 'Carnet d’interventions', description: 'Toutes les interventions du site : saisie dictée, recherche, onglet Maint', icone: 'carnet', type: 'interne', module: 'carnet' },
        { id: 'assistant-rotte', nom: 'Assistant maintenance', description: 'Questions écrites ou dictées sur les interventions, aide au diagnostic (IA)', icone: 'assistant', type: 'interne', module: 'assistant' },
        {
          id: 'rondes-rotte',
          nom: 'Rondes journalières',
          description: 'Ronde par zone, photos, alertes WhatsApp',
          icone: 'ronde',
          type: 'interne',
          module: 'rondes'
        },
        { id: 'analyses-rotte', nom: 'Analyses digestat', description: 'pH, AOV/TAC, acides gras, oligo-éléments, MS — Rotte', icone: 'analyse', type: 'interne', module: 'analyses' },
        { id: 'bougies',   nom: 'Suivi Bougies',     description: 'Tension des 12 bougies du moteur de cogénération', icone: 'bougie', type: 'interne', module: 'bougies' },
        { id: 'agitation', nom: 'Hauteur agitation', description: 'Hauteur des hélices des agitateurs (tours / mètres)', icone: 'agitation', type: 'interne', module: 'agitation' },
        { id: 'pompes-rotte', nom: 'Suivi des pompes', description: 'Remplacement de pièces — pompes, broyeur, séparateur', icone: 'pompe', type: 'interne', module: 'pompes' },
        { id: 'stock-rotte', nom: 'Stock pièces', description: 'Pièces détachées : quantités, casiers, à commander, QR codes', icone: 'stock', type: 'interne', module: 'stock' }
      ]
    },
    {
      id: 'arraincourt',
      nom: 'Arraincourt Biogaz',
      sousTitre: 'Univers Arraincourt Biogaz',
      couleur: '#1f5f8b',
      neon: '#38b6ff',
      apiUrl: 'https://script.google.com/macros/s/AKfycbzWi9pWu4hhTwIY0nXzHRE3ywgXUsCMcona7Uhim8pcSkb2BUtBA0BFrmzDc5zr3L0Twg/exec', // serveur Arraincourt
      outils: [
        { id: 'carnet-arr', nom: 'Carnet d’interventions', description: 'Toutes les interventions du site : saisie dictée, recherche, onglets Maint', icone: 'carnet', type: 'interne', module: 'carnet' },
        { id: 'assistant-arr', nom: 'Assistant maintenance', description: 'Questions écrites ou dictées sur les interventions, aide au diagnostic (IA)', icone: 'assistant', type: 'interne', module: 'assistant' },
        { id: 'suivi-arr', nom: 'Tableau de bord', description: 'CH4, électricité, incorporation et heures machine : courbes du relevé quotidien', icone: 'courbes', type: 'interne', module: 'suivi' },
        {
          id: 'ronde-arraincourt',
          nom: 'Ronde journalière Métha 2',
          description: 'Formulaire de ronde (Google Forms)',
          icone: 'ronde',
          type: 'lien',
          url: 'https://docs.google.com/forms/d/1_xC0e7xDNlrgE_1ww5FNLta0KF4CEoR1YNwzTqzgJMQ/viewform'
        },
        { id: 'nh3',         nom: 'Suivi NH3',            description: 'Analyses NH3 et charbon actif',      icone: 'filtre',      type: 'interne', module: 'nh3' },
        { id: 'clarke',      nom: 'Suivi Charbon Clarke', description: 'Remplacements de charbon — cuve 1, compresseur 2 étages, cuve 2', icone: 'compresseur', type: 'interne', module: 'clarke' },
        { id: 'eau-arr',     nom: 'Consommation d’eau',   description: 'Relevés du compteur (paramètre 01) → moyenne par mois', icone: 'eau', type: 'interne', module: 'eau' },
        { id: 'analyses-arr', nom: 'Analyses digestat', description: 'pH, AOV/TAC, acides gras, oligo-éléments, MS — Arraincourt', icone: 'analyse', type: 'interne', module: 'analyses' },
        { id: 'pompes-arr', nom: 'Suivi des pompes', description: 'Remplacement de pièces — pompes, broyeurs, séparateur', icone: 'pompe', type: 'interne', module: 'pompes' },
        { id: 'stock-arr', nom: 'Stock pièces', description: 'Pièces détachées : quantités, casiers, à commander, QR codes', icone: 'stock', type: 'interne', module: 'stock' }
      ]
    },
    {
      id: 'snc',
      nom: 'SNC Poinsirez',
      sousTitre: 'Matériel agricole — filtration',
      couleur: '#6b3fa0',   // violet : fond de l'outil
      neon: '#c08bff',
      // Adresse /exec de l'appli Apps Script « Filtration » (feuille Listing filtration, avec Portail.gs).
      // Vide = adresse à saisir dans Réglages ; en attendant, l'outil s'ouvre en démonstration.
      apiUrl: 'https://script.google.com/macros/s/AKfycbyRJXKQI87ovtKb-ShRZFrKlh5xZgUXWAIITI4Kel-flpORFn1UjyrT4p0bWic78gz6/exec',
      outils: [
        { id: 'filtration-snc', nom: 'Listing filtration', description: 'Filtres par marque et engin : stock, inventaire annuel, alertes mail, historique', icone: 'filtre', type: 'interne', module: 'filtration' }
      ]
    },
    {
      id: 'karcher',
      nom: 'Kärcher',
      sousTitre: 'Nettoyeurs haute pression — fiches & pièces',
      couleur: '#8a6d00',   // or Kärcher foncé (texte blanc lisible)
      neon: '#ffe600',
      local: true,          // pas de serveur : données gardées sur l'appareil, absent des Réglages
      apiUrl: '',
      outils: [
        { id: 'karcher', nom: 'Fiches Kärcher', description: 'Fiches des 4 nettoyeurs HP et vignettes des pièces (buses, lances, flexibles, joints)', icone: 'karcher', type: 'interne', module: 'karcher' }
      ]
    },
    {
      id: 'modes',
      nom: 'Modes opératoires',
      sousTitre: 'Vidéos d’entretien, étape par étape',
      couleur: '#0f6b6b',   // bleu-vert foncé
      neon: '#3fe0d0',
      local: true,          // pas de serveur : absent des Réglages
      apiUrl: '',
      outils: [
        { id: 'modes', nom: 'Modes opératoires', description: 'Vidéos : nettoyage du séparateur Bauer (cas courant, grille dure)', icone: 'modes', type: 'interne', module: 'modes' }
      ]
    },
    {
      id: 'taches',
      nom: 'Tâches',
      sousTitre: 'Toutes les équipes — tableau de tâches',
      couleur: '#b8651b',   // ambre : fond de l'outil
      neon: '#ffb547',
      // Adresse /exec de l'appli Apps Script « Trello Perso » (feuille Trello perso, avec Portail.gs).
      // Vide = adresse à saisir dans Réglages ; en attendant, l'outil s'ouvre en démonstration.
      apiUrl: '',
      outils: [
        { id: 'taches', nom: 'Tâches', description: 'Tableau de tâches par équipe : colonnes, exécutants, échéances, photos', icone: 'taches', type: 'interne', module: 'taches' },
        { id: 'dictee', nom: 'Dictée tâche', description: 'Dis ta tâche au micro : elle est créée toute seule (équipe, exécutants, échéance)', icone: 'micro', type: 'interne', module: 'dictee' }
      ]
    }
  ],

};
