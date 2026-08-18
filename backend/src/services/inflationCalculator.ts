import prisma from "../prismaClient.js";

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

export class InflationService {
  /**
   * Récupère la dernière période (mois/année) présente en base
   */
  static async getLatestPeriod(): Promise<{ mois: number; annee: number } | null> {
    const latest = await prisma.prixIndice.findFirst({
      orderBy: [
        { annee: "desc" },
        { mois: "desc" },
      ],
      select: { mois: true, annee: true },
    });
    return latest;
  }

  /**
   * Calcule le mois et l'année d'il y a N mois
   */
  static getPeriodMonthsAgo(mois: number, annee: number, offsetMonths: number): { mois: number; annee: number } {
    const totalMonths = annee * 12 + (mois - 1) - offsetMonths;
    const targetAnnee = Math.floor(totalMonths / 12);
    const targetMois = (totalMonths % 12) + 1;
    return { mois: targetMois, annee: targetAnnee };
  }

  /**
   * Simule le coût d'un panier aujourd'hui vs 6 mois vs 12 mois
   */
  static async simulateBasket(
    regionCode: string,
    lignes: { categorieId: number; quantiteEstimee: number; budgetAlloue: number }[]
  ): Promise<BasketSimulationResult> {
    const region = await prisma.region.findUnique({
      where: { code: regionCode },
    });

    const regionNom = region?.nom || regionCode;
    const latest = await this.getLatestPeriod();
    if (!latest) {
      throw new Error("Aucun indice de prix disponible dans la base de données.");
    }

    const period6mAgo = this.getPeriodMonthsAgo(latest.mois, latest.annee, 6);
    const period12mAgo = this.getPeriodMonthsAgo(latest.mois, latest.annee, 12);

    const categories = await prisma.categorieDepense.findMany();
    const catMap = new Map(categories.map((c) => [c.id, c]));

    let totalActuel = 0;
    let totalIlYA6Mois = 0;
    let totalIlYA12Mois = 0;

    const detailsParCategorie: BasketSimulationItem[] = [];

    for (const ligne of lignes) {
      const cat = catMap.get(ligne.categorieId);
      const catNom = cat?.nom || `Catégorie ${ligne.categorieId}`;
      const icone = cat?.icone || "📦";

      // Récupérer les indices pour cette catégorie et région aux 3 dates
      const [currentIndice, indice6m, indice12m] = await Promise.all([
        prisma.prixIndice.findFirst({
          where: { regionCode, categorieId: ligne.categorieId, annee: latest.annee, mois: latest.mois },
        }),
        prisma.prixIndice.findFirst({
          where: { regionCode, categorieId: ligne.categorieId, annee: period6mAgo.annee, mois: period6mAgo.mois },
        }),
        prisma.prixIndice.findFirst({
          where: { regionCode, categorieId: ligne.categorieId, annee: period12mAgo.annee, mois: period12mAgo.mois },
        }),
      ]);

      const idxNow = currentIndice?.valeurIndice || 100;
      const idx6m = indice6m?.valeurIndice || idxNow;
      const idx12m = indice12m?.valeurIndice || idx6m;

      const budgetActuel = Math.round(ligne.budgetAlloue * ligne.quantiteEstimee);
      // Coût dans le passé proportionnel à l'indice : CostPast = CostNow * (IndicePast / IndiceNow)
      const budget6m = Math.round(budgetActuel * (idx6m / idxNow));
      const budget12m = Math.round(budgetActuel * (idx12m / idxNow));

      const var6m = idx6m > 0 ? ((idxNow - idx6m) / idx6m) * 100 : 0;
      const var12m = idx12m > 0 ? ((idxNow - idx12m) / idx12m) * 100 : 0;

      totalActuel += budgetActuel;
      totalIlYA6Mois += budget6m;
      totalIlYA12Mois += budget12m;

      detailsParCategorie.push({
        categorieId: ligne.categorieId,
        categorieNom: catNom,
        icone,
        quantiteEstimee: ligne.quantiteEstimee,
        budgetActuel,
        budgetIlYA6Mois: budget6m,
        budgetIlYA12Mois: budget12m,
        variation6MoisPct: Number(var6m.toFixed(2)),
        variation12MoisPct: Number(var12m.toFixed(2)),
      });
    }

    const varTotal6m = totalIlYA6Mois > 0 ? ((totalActuel - totalIlYA6Mois) / totalIlYA6Mois) * 100 : 0;
    const varTotal12m = totalIlYA12Mois > 0 ? ((totalActuel - totalIlYA12Mois) / totalIlYA12Mois) * 100 : 0;

    return {
      regionCode,
      regionNom,
      totalActuel,
      totalIlYA6Mois,
      totalIlYA12Mois,
      variation6MoisPct: Number(varTotal6m.toFixed(2)),
      variation12MoisPct: Number(varTotal12m.toFixed(2)),
      difference6MoisFCFA: totalActuel - totalIlYA6Mois,
      difference12MoisFCFA: totalActuel - totalIlYA12Mois,
      detailsParCategorie,
      dernierePeriode: latest,
    };
  }

  /**
   * Calcule le résumé de l'inflation (1M, 3M, 12M) pour une région ou niveau national
   */
  static async getInflationSummary(regionCode?: string) {
    const latest = await this.getLatestPeriod();
    if (!latest) {
      return {
        latestPeriod: null,
        inflation1M: 0,
        inflation3M: 0,
        inflation12M: 0,
        categories: [],
      };
    }

    const p1mAgo = this.getPeriodMonthsAgo(latest.mois, latest.annee, 1);
    const p3mAgo = this.getPeriodMonthsAgo(latest.mois, latest.annee, 3);
    const p12mAgo = this.getPeriodMonthsAgo(latest.mois, latest.annee, 12);

    const whereClause = regionCode ? { regionCode } : {};

    const [currentIndices, indices1m, indices3m, indices12m, categories] = await Promise.all([
      prisma.prixIndice.findMany({ where: { ...whereClause, annee: latest.annee, mois: latest.mois } }),
      prisma.prixIndice.findMany({ where: { ...whereClause, annee: p1mAgo.annee, mois: p1mAgo.mois } }),
      prisma.prixIndice.findMany({ where: { ...whereClause, annee: p3mAgo.annee, mois: p3mAgo.mois } }),
      prisma.prixIndice.findMany({ where: { ...whereClause, annee: p12mAgo.annee, mois: p12mAgo.mois } }),
      prisma.categorieDepense.findMany(),
    ]);

    const avg = (arr: { valeurIndice: number }[]) =>
      arr.length > 0 ? arr.reduce((acc, x) => acc + x.valeurIndice, 0) / arr.length : 100;

    const curAvg = avg(currentIndices);
    const p1mAvg = avg(indices1m);
    const p3mAvg = avg(indices3m);
    const p12mAvg = avg(indices12m);

    const calcPct = (now: number, past: number) => (past > 0 ? Number((((now - past) / past) * 100).toFixed(2)) : 0);

    const categoryBreakdown = categories.map((cat) => {
      const curCat = currentIndices.filter((i) => i.categorieId === cat.id);
      const p1mCat = indices1m.filter((i) => i.categorieId === cat.id);
      const p3mCat = indices3m.filter((i) => i.categorieId === cat.id);
      const p12mCat = indices12m.filter((i) => i.categorieId === cat.id);

      const curVal = avg(curCat);
      const p1mVal = avg(p1mCat);
      const p3mVal = avg(p3mCat);
      const p12mVal = avg(p12mCat);

      return {
        categorieId: cat.id,
        nom: cat.nom,
        icone: cat.icone,
        valeurIndice: Number(curVal.toFixed(2)),
        var1M: calcPct(curVal, p1mVal),
        var3M: calcPct(curVal, p3mVal),
        var12M: calcPct(curVal, p12mVal),
      };
    });

    return {
      latestPeriod: latest,
      regionCode: regionCode || "NATIONAL",
      inflation1M: calcPct(curAvg, p1mAvg),
      inflation3M: calcPct(curAvg, p3mAvg),
      inflation12M: calcPct(curAvg, p12mAvg),
      categories: categoryBreakdown,
    };
  }

  /**
   * Calcule l'historique temporel pour graphiques : Région sélectionnée vs Moyenne Nationale
   */
  static async getComparisonTimeline(regionCode: string, categorieId?: number) {
    const whereRegion: any = { regionCode };
    const whereNational: any = {};
    if (categorieId) {
      whereRegion.categorieId = categorieId;
      whereNational.categorieId = categorieId;
    }

    const [regionData, nationalData] = await Promise.all([
      prisma.prixIndice.findMany({
        where: whereRegion,
        orderBy: [{ annee: "asc" }, { mois: "asc" }],
      }),
      prisma.prixIndice.findMany({
        where: whereNational,
        orderBy: [{ annee: "asc" }, { mois: "asc" }],
      }),
    ]);

    // Grouper par "YYYY-MM"
    const timelineMap = new Map<string, { annee: number; mois: number; regionIndice: number; nationalIndice: number; regionCount: number; nationalCount: number }>();

    for (const r of regionData) {
      const key = `${r.annee}-${String(r.mois).padStart(2, "0")}`;
      if (!timelineMap.has(key)) {
        timelineMap.set(key, { annee: r.annee, mois: r.mois, regionIndice: 0, nationalIndice: 0, regionCount: 0, nationalCount: 0 });
      }
      const entry = timelineMap.get(key)!;
      entry.regionIndice += r.valeurIndice;
      entry.regionCount += 1;
    }

    for (const n of nationalData) {
      const key = `${n.annee}-${String(n.mois).padStart(2, "0")}`;
      if (!timelineMap.has(key)) {
        timelineMap.set(key, { annee: n.annee, mois: n.mois, regionIndice: 0, nationalIndice: 0, regionCount: 0, nationalCount: 0 });
      }
      const entry = timelineMap.get(key)!;
      entry.nationalIndice += n.valeurIndice;
      entry.nationalCount += 1;
    }

    const MOIS_NOMS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];

    const timeline = Array.from(timelineMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, val]) => {
        const regionAvg = val.regionCount > 0 ? Number((val.regionIndice / val.regionCount).toFixed(2)) : null;
        const nationalAvg = val.nationalCount > 0 ? Number((val.nationalIndice / val.nationalCount).toFixed(2)) : null;

        return {
          dateKey: key,
          label: `${MOIS_NOMS[val.mois - 1]} ${val.annee}`,
          mois: val.mois,
          annee: val.annee,
          valeurRegion: regionAvg,
          valeurNational: nationalAvg,
        };
      });

    return timeline;
  }
}
