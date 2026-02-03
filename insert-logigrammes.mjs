import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './drizzle/schema.js';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection, { schema, mode: 'default' });

const logigrammes = [
  {
    processusId: 'commerce',
    nom: 'Logigramme Commerce',
    code: `graph TD
    A[Début: Réception demande client] --> B{Type de demande?}
    B -->|Email| C[Analyse email]
    B -->|Téléphone| D[Prise de notes]
    B -->|Visite| E[Entretien direct]
    C --> F[Analyse des exigences]
    D --> F
    E --> F
    F --> G[Vérification faisabilité technique]
    G --> H{Faisable?}
    H -->|Non| I[Retour client avec alternatives]
    I --> J[Fin: Demande refusée]
    H -->|Oui| K[Calcul des coûts]
    K --> L[Réalisation du devis]
    L --> M[Validation interne]
    M --> N{Devis validé?}
    N -->|Non| K
    N -->|Oui| O[Envoi devis au client]
    O --> P{Client accepte?}
    P -->|Non| Q[Fin: Devis refusé]
    P -->|Oui| R[Création commande client]
    R --> S[Planification production]
    S --> T[Préparation documents]
    T --> U[Fin: Commande validée]`
  },
  {
    processusId: 'methodes',
    nom: 'Logigramme Méthodes & Industrialisation',
    code: `graph TD
    A[Début: Réception commande] --> B[Analyse technique pièce]
    B --> C[Étude de faisabilité]
    C --> D{Gamme existante?}
    D -->|Oui| E[Adaptation gamme existante]
    D -->|Non| F[Création nouvelle gamme]
    E --> G[Définition des étapes]
    F --> G
    G --> H[Sélection des équipements]
    H --> I[Calcul des temps]
    I --> J[Définition des paramètres process]
    J --> K[Validation technique]
    K --> L{Validé?}
    L -->|Non| G
    L -->|Oui| M[Création dossier de fabrication]
    M --> N[Transmission à la production]
    N --> O[Fin: Gamme validée]`
  },
  {
    processusId: 'traitement-surface',
    nom: 'Logigramme Traitement de Surface',
    code: `graph TD
    A[Début: Réception pièces] --> B[Vérification conformité]
    B --> C{Conforme?}
    C -->|Non| D[Retour fournisseur]
    D --> E[Fin: Pièces non conformes]
    C -->|Oui| F[Identification et traçabilité]
    F --> G[Dégraissage]
    G --> H[Décapage]
    H --> I[Rinçage]
    I --> J[Contrôle intermédiaire]
    J --> K{Qualité OK?}
    K -->|Non| G
    K -->|Oui| L[Préparation au traitement]
    L --> M[Réglage paramètres]
    M --> N[Passage en ligne de traitement]
    N --> O[Contrôle épaisseur]
    O --> P{Conforme?}
    P -->|Non| Q[Retouche]
    Q --> N
    P -->|Oui| R[Séchage]
    R --> S[Fin: Traitement terminé]`
  },
  {
    processusId: 'peinture-liquide',
    nom: 'Logigramme Peinture Liquide',
    code: `graph TD
    A[Début: Pièces préparées] --> B[Vérification état surface]
    B --> C{Surface OK?}
    C -->|Non| D[Retour préparation]
    C -->|Oui| E[Réglage cabine peinture]
    E --> F[Préparation peinture]
    F --> G[Test viscosité]
    G --> H{Viscosité OK?}
    H -->|Non| F
    H -->|Oui| I[Application couche primaire]
    I --> J[Séchage primaire]
    J --> K[Ponçage léger]
    K --> L[Application couche finition]
    L --> M[Séchage final]
    M --> N[Contrôle aspect]
    N --> O{Qualité OK?}
    O -->|Non| P[Retouche]
    P --> L
    O -->|Oui| Q[Contrôle épaisseur]
    Q --> R{Épaisseur OK?}
    R -->|Non| P
    R -->|Oui| S[Fin: Peinture terminée]`
  },
  {
    processusId: 'peinture-poudre',
    nom: 'Logigramme Peinture Poudre',
    code: `graph TD
    A[Début: Pièces préparées] --> B[Vérification propreté]
    B --> C{Propre?}
    C -->|Non| D[Nettoyage]
    D --> B
    C -->|Oui| E[Accrochage sur ligne]
    E --> F[Réglage pistolet électrostatique]
    F --> G[Application poudre]
    G --> H[Contrôle couverture]
    H --> I{Couverture OK?}
    I -->|Non| G
    I -->|Oui| J[Passage au four]
    J --> K[Cuisson température contrôlée]
    K --> L[Refroidissement]
    L --> M[Décrochage]
    M --> N[Contrôle final]
    N --> O{Qualité OK?}
    O -->|Non| P[Retouche ou reprise]
    P --> E
    O -->|Oui| Q[Fin: Peinture terminée]`
  },
  {
    processusId: 'montage',
    nom: 'Logigramme Montage/Assemblage',
    code: `graph TD
    A[Début: Pièces finies] --> B[Vérification nomenclature]
    B --> C[Préparation poste assemblage]
    C --> D[Contrôle pièces entrantes]
    D --> E{Toutes pièces OK?}
    E -->|Non| F[Signalement manquant]
    F --> D
    E -->|Oui| G[Assemblage étape 1]
    G --> H[Contrôle intermédiaire]
    H --> I{Conforme?}
    I -->|Non| G
    I -->|Oui| J[Assemblage étape 2]
    J --> K[Serrage/Fixation]
    K --> L[Contrôle final assemblage]
    L --> M{Qualité OK?}
    M -->|Non| N[Démontage et reprise]
    N --> G
    M -->|Oui| O[Emballage]
    O --> P[Fin: Assemblage terminé]`
  },
  {
    processusId: 'achats',
    nom: 'Logigramme Achats',
    code: `graph TD
    A[Début: Besoin identifié] --> B[Analyse du besoin]
    B --> C[Recherche fournisseurs]
    C --> D[Demande de devis]
    D --> E[Réception offres]
    E --> F[Comparaison offres]
    F --> G{Fournisseur habituel?}
    G -->|Oui| H[Vérification historique]
    G -->|Non| I[Évaluation nouveau fournisseur]
    H --> J[Négociation]
    I --> J
    J --> K{Accord trouvé?}
    K -->|Non| C
    K -->|Oui| L[Création bon de commande]
    L --> M[Validation hiérarchique]
    M --> N{Validé?}
    N -->|Non| J
    N -->|Oui| O[Envoi commande]
    O --> P[Suivi livraison]
    P --> Q[Fin: Commande passée]`
  },
  {
    processusId: 'qualite',
    nom: 'Logigramme Qualité',
    code: `graph TD
    A[Début: Produit à contrôler] --> B[Identification du produit]
    B --> C[Sélection plan de contrôle]
    C --> D[Contrôle visuel]
    D --> E{Aspect OK?}
    E -->|Non| F[Signalement défaut]
    F --> G[Analyse cause]
    G --> H{Retouche possible?}
    H -->|Oui| I[Retour production]
    H -->|Non| J[Mise au rebut]
    E -->|Oui| K[Contrôles dimensionnels]
    K --> L{Dimensions OK?}
    L -->|Non| F
    L -->|Oui| M[Contrôles spécifiques]
    M --> N{Tests OK?}
    N -->|Non| F
    N -->|Oui| O[Validation finale]
    O --> P[Marquage conforme]
    P --> Q[Enregistrement résultats]
    Q --> R[Fin: Produit validé]
    I --> A
    J --> S[Fin: Produit rebuté]`
  }
];

console.log('Insertion des logigrammes...');

for (const logi of logigrammes) {
  try {
    // Vérifier si un logigramme existe déjà pour ce processus
    const existing = await db.query.logigrammes.findFirst({
      where: (logigrammes, { eq }) => eq(logigrammes.processusId, logi.processusId)
    });

    if (existing) {
      // Mettre à jour
      await db.update(schema.logigrammes)
        .set({ nom: logi.nom, code: logi.code, updatedAt: new Date() })
        .where(eq(schema.logigrammes.id, existing.id));
      console.log(`✓ Logigramme mis à jour: ${logi.nom}`);
    } else {
      // Insérer
      await db.insert(schema.logigrammes).values(logi);
      console.log(`✓ Logigramme créé: ${logi.nom}`);
    }
  } catch (error) {
    console.error(`✗ Erreur pour ${logi.nom}:`, error);
  }
}

console.log('Terminé!');
await connection.end();
process.exit(0);
