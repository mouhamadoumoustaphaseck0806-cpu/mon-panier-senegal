export interface Region {
  id: number;
  nom: string;
  code: string;
  population: number;
}

export interface CategorieDepense {
  id: number;
  nom: string;
  description?: string | null;
  icone?: string | null;
}

export interface Utilisateur {
  id: number;
  email: string;
  nom: string;
  role: "USER" | "ADMIN";
  regionId: number;
  region?: Region;
  createdAt?: string;
}

export interface PrixIndice {
  id: number;
  categorieId: number;
  categorie: CategorieDepense;
  regionCode: string;
  region: Region;
  mois: number;
  annee: number;
  valeurIndice: number;
  source?: string | null;
  createdAt: string;
}

export interface CategorySummary {
  categorieId: number;
  nom: string;
  icone: string;
  valeurIndice: number;
  var1M: number;
  var3M: number;
  var12M: number;
}

export interface InflationSummary {
  latestPeriod: { mois: number; annee: number } | null;
  regionCode: string;
  inflation1M: number;
  inflation3M: number;
  inflation12M: number;
  categories: CategorySummary[];
}

export interface TimelineDataPoint {
  dateKey: string;
  label: string;
  mois: number;
  annee: number;
  valeurRegion: number | null;
  valeurNational: number | null;
}

export interface LignePanierInput {
  categorieId: number;
  quantiteEstimee: number;
  budgetAlloue: number;
}

export interface LignePanier {
  id: number;
  panierId: number;
  categorieId: number;
  categorie: CategorieDepense;
  quantiteEstimee: number;
  budgetAlloue: number;
}

export interface PanierUtilisateur {
  id: number;
  utilisateurId: number;
  nomPanier: string;
  createdAt: string;
  lignes: LignePanier[];
}

export interface BasketSimulationItem {
  categorieId: number;
  categorieNom: string;
  icone: string;
  quantiteEstimee: number;
  budgetActuel: number;
  budgetIlYA6Mois: number;
  budgetIlYA12Mois: number;
  variation6MoisPct: number;
  variation12MoisPct: number;
}

export interface BasketSimulationResult {
  regionCode: string;
  regionNom: string;
  totalActuel: number;
  totalIlYA6Mois: number;
  totalIlYA12Mois: number;
  variation6MoisPct: number;
  variation12MoisPct: number;
  difference6MoisFCFA: number;
  difference12MoisFCFA: number;
  detailsParCategorie: BasketSimulationItem[];
  dernierePeriode: { mois: number; annee: number };
}

export interface Alerte {
  id: number;
  utilisateurId: number;
  categorieId: number;
  categorie: CategorieDepense;
  seuilVariation: number;
  actif: boolean;
}

export interface AlerteTrigger {
  alerteId: number;
  categorieNom: string;
  icone: string;
  seuilConfigure: number;
  variationObservee: number;
  region: string;
  message: string;
  date: string;
}

export interface AdminStats {
  statistiques: {
    totalUsers: number;
    totalPaniers: number;
    totalAlertes: number;
    totalIndices: number;
    totalRegions: number;
    totalCategories: number;
  };
  latestIndices: PrixIndice[];
  usersRepartition: { regionNom: string; utilisateursCount: number }[];
}
