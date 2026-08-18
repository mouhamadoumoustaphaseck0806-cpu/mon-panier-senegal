import type { Request, Response } from "express";
import { InflationService } from "../services/inflationCalculator.js";

export const getInflationSummary = async (req: Request, res: Response) => {
  try {
    const { regionCode } = req.query;
    const summary = await InflationService.getInflationSummary(
      regionCode ? String(regionCode) : undefined
    );
    return res.json(summary);
  } catch (error) {
    console.error("Erreur getInflationSummary:", error);
    return res.status(500).json({ message: "Erreur lors du calcul du résumé d'inflation." });
  }
};

export const getRegionalComparison = async (req: Request, res: Response) => {
  try {
    const { regionCode, categorieId } = req.query;
    if (!regionCode) {
      return res.status(400).json({ message: "Le paramètre regionCode est obligatoire." });
    }

    const timeline = await InflationService.getComparisonTimeline(
      String(regionCode),
      categorieId ? Number(categorieId) : undefined
    );

    return res.json(timeline);
  } catch (error) {
    console.error("Erreur getRegionalComparison:", error);
    return res.status(500).json({ message: "Erreur lors du calcul de la comparaison régionale." });
  }
};
