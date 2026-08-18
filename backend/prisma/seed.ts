import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ============================================================
// Données de référence réalistes pour le Sénégal (ANSD - IPC)
// ============================================================

export const REGIONS = [
  { nom: "Dakar", code: "DKR", population: 3896000 },
  { nom: "Thiès", code: "THS", population: 2162000 },
  { nom: "Saint-Louis", code: "SLS", population: 1123000 },
  { nom: "Kaolack", code: "KLK", population: 1155000 },
  { nom: "Ziguinchor", code: "ZIG", population: 685000 },
];

export const CATEGORIES = [
  {
    nom: "Alimentation",
    description: "Produits de base (Riz brisé, mil, huile d'arachide, poisson thiof, pain, légumes)",
    icone: "🛒",
  },
  {
    nom: "Logement & Énergie",
    description: "Loyer moyen, électricité (Senelec), eau potable (Sen'Eau), gaz butane (bouteille 6kg/12kg)",
    icone: "🏠",
  },
  {
    nom: "Transport",
    description: "Transports en commun (Dakar Dem Dikk, cars rapides, tata, clando), carburant (essence/gasoil)",
    icone: "🚌",
  },
  {
    nom: "Santé",
    description: "Consultations cliniques, médicaments de première nécessité, mutuelles de santé régionales",
    icone: "🏥",
  },
  {
    nom: "Éducation",
    description: "Frais d'inscription scolaire, manuels et fournitures de rentrée, cours d'appui",
    icone: "📚",
  },
  {
    nom: "Autres biens & services",
    description: "Habillement traditionnel et confection, télécommunications (forfaits internet/voix), hygiène",
    icone: "🛍️",
  },
];

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BASE_INDICE: Record<string, number> = {
  Alimentation: 100,
  "Logement & Énergie": 100,
  Transport: 100,
  Santé: 100,
  Éducation: 100,
  "Autres biens & services": 100,
};

const INFLATION_MENSUELLE: Record<string, number> = {
  Alimentation: 0.0038, // ~4.6% par an
  "Logement & Énergie": 0.0028, // ~3.4% par an
  Transport: 0.0032, // ~3.9% par an
  Santé: 0.0022, // ~2.7% par an
  Éducation: 0.0018, // ~2.2% par an
  "Autres biens & services": 0.0025, // ~3.0% par an
};

const FACTEUR_REGION: Record<string, number> = {
  DKR: 1.06, // Dakar (coût plus élevé)
  THS: 1.01, // Thiès
  SLS: 0.97, // Saint-Louis
  KLK: 0.95, // Kaolack
  ZIG: 0.98, // Ziguinchor
};

export async function seedDatabase() {
  console.log("🌱 [ANSD] Démarrage du peuplement de la base Mon Panier Sénégal...");

  // 0. Nettoyage ordonné
  await prisma.lignePanier.deleteMany();
  await prisma.panierUtilisateur.deleteMany();
  await prisma.alerte.deleteMany();
  await prisma.prixIndice.deleteMany();
  await prisma.utilisateur.deleteMany();
  await prisma.categorieDepense.deleteMany();
  await prisma.region.deleteMany();

  // 1. Création des Régions
  const regionsMap = new Map<string, { id: number; code: string; nom: string }>();
  for (const r of REGIONS) {
    const created = await prisma.region.create({ data: r });
    regionsMap.set(r.code, created);
  }
  console.log(`✅ ${REGIONS.length} régions créées (Dakar, Thiès, St-Louis, Kaolack, Ziguinchor)`);

  // 2. Création des Catégories
  const categoriesMap = new Map<string, { id: number; nom: string }>();
  for (const c of CATEGORIES) {
    const created = await prisma.categorieDepense.create({ data: c });
    categoriesMap.set(c.nom, created);
  }
  console.log(`✅ ${CATEGORIES.length} catégories de dépenses créées`);

  // 3. Génération des 24 mois d'indices de prix (Juillet 2024 à Juin 2026)
  const rand = mulberry32(2026);
  const MOIS_DEBUT = 7;
  const ANNEE_DEBUT = 2024;
  const NB_MOIS = 24;

  const indicesData: {
    categorieId: number;
    regionCode: string;
    mois: number;
    annee: number;
    valeurIndice: number;
    source: string;
  }[] = [];

  for (let i = 0; i < NB_MOIS; i++) {
    const mois = ((MOIS_DEBUT - 1 + i) % 12) + 1;
    const annee = ANNEE_DEBUT + Math.floor((MOIS_DEBUT - 1 + i) / 12);

    for (const r of REGIONS) {
      for (const c of CATEGORIES) {
        const base = BASE_INDICE[c.nom];
        const facteur = FACTEUR_REGION[r.code] || 1.0;
        const inflationTrend = Math.pow(1 + INFLATION_MENSUELLE[c.nom], i);
        // Bruit statistique réaliste (±0.4%)
        const fluctuation = 1 + (rand() - 0.5) * 0.008;
        // Effet saisonnier (Tabaski/Ramadan : pic en alimentation au mois 3 et 6)
        const saisonnalite = (c.nom === "Alimentation" && (mois === 3 || mois === 6)) ? 1.015 : 1.0;

        const valeurIndice = Math.round(base * facteur * inflationTrend * fluctuation * saisonnalite * 100) / 100;

        indicesData.push({
          categorieId: categoriesMap.get(c.nom)!.id,
          regionCode: r.code,
          mois,
          annee,
          valeurIndice,
          source: "ANSD - Indice Harmonisé des Prix à la Consommation (IHPC)",
        });
      }
    }
  }

  await prisma.prixIndice.createMany({ data: indicesData });
  console.log(`✅ ${indicesData.length} indices de prix enregistrés sur ${NB_MOIS} mois.`);

  // 4. Comptes de démonstration avec hashage bcryptjs
  const salt = await bcrypt.genSalt(10);
  const demoPasswordHash = await bcrypt.hash("password123", salt);
  const adminPasswordHash = await bcrypt.hash("admin123", salt);

  const demoUser = await prisma.utilisateur.create({
    data: {
      email: "demo@panier.sn",
      motDePasseHash: demoPasswordHash,
      nom: "Moussa Diop (Citoyen)",
      regionId: regionsMap.get("DKR")!.id,
      role: Role.USER,
    },
  });

  const adminUser = await prisma.utilisateur.create({
    data: {
      email: "admin@panier.sn",
      motDePasseHash: adminPasswordHash,
      nom: "Aminata Ndiaye (Analyste ANSD)",
      regionId: regionsMap.get("DKR")!.id,
      role: Role.ADMIN,
    },
  });
  console.log("✅ Comptes de démo créés : demo@panier.sn (password123) / admin@panier.sn (admin123)");

  // 5. Panier exemple pour l'utilisateur démo
  const panier = await prisma.panierUtilisateur.create({
    data: {
      utilisateurId: demoUser.id,
      nomPanier: "Panier Mensuel Famille Dakar",
      lignes: {
        create: [
          { categorieId: categoriesMap.get("Alimentation")!.id, quantiteEstimee: 1, budgetAlloue: 160000 },
          { categorieId: categoriesMap.get("Logement & Énergie")!.id, quantiteEstimee: 1, budgetAlloue: 85000 },
          { categorieId: categoriesMap.get("Transport")!.id, quantiteEstimee: 1, budgetAlloue: 50000 },
          { categorieId: categoriesMap.get("Santé")!.id, quantiteEstimee: 1, budgetAlloue: 30000 },
          { categorieId: categoriesMap.get("Éducation")!.id, quantiteEstimee: 1, budgetAlloue: 25000 },
          { categorieId: categoriesMap.get("Autres biens & services")!.id, quantiteEstimee: 1, budgetAlloue: 40000 },
        ],
      },
    },
  });
  console.log(`✅ Panier démo créé : « ${panier.nomPanier} » (Budget total : 390 000 FCFA/mois)`);

  // 6. Alertes configurées
  await prisma.alerte.createMany({
    data: [
      {
        utilisateurId: demoUser.id,
        categorieId: categoriesMap.get("Alimentation")!.id,
        seuilVariation: 3.5, // Alerte si > 3.5% de hausse
        actif: true,
      },
      {
        utilisateurId: demoUser.id,
        categorieId: categoriesMap.get("Transport")!.id,
        seuilVariation: 2.5,
        actif: true,
      },
    ],
  });
  console.log("✅ Alertes de seuil d'inflation configurées.");
  console.log("🎉 Seed ANSD terminé avec succès !");
}

if (process.argv[1]?.includes("seed.ts")) {
  seedDatabase()
    .catch((e) => {
      console.error("❌ Erreur pendant le seed :", e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
