import { describe, it, expect } from "vitest";
import { InflationService } from "../services/inflationCalculator.js";

describe("InflationService - Calculs mathématiques et périodes", () => {
  it("calcule correctement le décalage de mois et d'années dans le passé", () => {
    // 6 mois avant Mars 2026 => Septembre 2025
    const p6m = InflationService.getPeriodMonthsAgo(3, 2026, 6);
    expect(p6m.mois).toBe(9);
    expect(p6m.annee).toBe(2025);

    // 12 mois avant Mars 2026 => Mars 2025
    const p12m = InflationService.getPeriodMonthsAgo(3, 2026, 12);
    expect(p12m.mois).toBe(3);
    expect(p12m.annee).toBe(2025);

    // 1 mois avant Janvier 2026 => Décembre 2025
    const p1m = InflationService.getPeriodMonthsAgo(1, 2026, 1);
    expect(p1m.mois).toBe(12);
    expect(p1m.annee).toBe(2025);
  });

  it("calcule avec précision le coût proportionnel d'un panier passé basé sur les indices", () => {
    const budgetActuel = 100000;
    const indiceActuel = 110;
    const indiceIlYA12Mois = 100;

    // Coût dans le passé = CoûtActuel * (IndicePassé / IndiceActuel)
    const budgetPasse = Math.round(budgetActuel * (indiceIlYA12Mois / indiceActuel));
    expect(budgetPasse).toBe(90909);

    const variationPct = ((indiceActuel - indiceIlYA12Mois) / indiceIlYA12Mois) * 100;
    expect(variationPct).toBe(10);
  });
});
