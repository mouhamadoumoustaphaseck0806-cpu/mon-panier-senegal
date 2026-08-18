import type { Response } from "express";
import prisma from "../prismaClient.js";
import type { AuthRequest } from "../middleware/auth.js";
import { InflationService } from "../services/inflationCalculator.js";

export const getUserAlertes = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const alertes = await prisma.alerte.findMany({
      where: { utilisateurId: req.user.id },
      include: { categorie: true },
      orderBy: { id: "desc" },
    });

    return res.json(alertes);
  } catch (error) {
    console.error("Erreur getUserAlertes:", error);
    return res.status(500).json({ message: "Erreur lors de la récupération des alertes." });
  }
};

export const createAlerte = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const { categorieId, seuilVariation, actif } = req.body;

    const alerte = await prisma.alerte.create({
      data: {
        utilisateurId: req.user.id,
        categorieId: Number(categorieId),
        seuilVariation: Number(seuilVariation),
        actif: actif !== undefined ? Boolean(actif) : true,
      },
      include: { categorie: true },
    });

    return res.status(201).json({
      message: "Alerte créée avec succès.",
      alerte,
    });
  } catch (error) {
    console.error("Erreur createAlerte:", error);
    return res.status(500).json({ message: "Erreur lors de la création de l'alerte." });
  }
};

export const updateAlerte = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const alerteId = Number(req.params.id);
    const existing = await prisma.alerte.findFirst({
      where: { id: alerteId, utilisateurId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ message: "Alerte introuvable." });
    }

    const { seuilVariation, actif } = req.body;
    const updateData: any = {};
    if (seuilVariation !== undefined) updateData.seuilVariation = Number(seuilVariation);
    if (actif !== undefined) updateData.actif = Boolean(actif);

    const updated = await prisma.alerte.update({
      where: { id: alerteId },
      data: updateData,
      include: { categorie: true },
    });

    return res.json({
      message: "Alerte mise à jour.",
      alerte: updated,
    });
  } catch (error) {
    console.error("Erreur updateAlerte:", error);
    return res.status(500).json({ message: "Erreur lors de la mise à jour de l'alerte." });
  }
};

export const deleteAlerte = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const alerteId = Number(req.params.id);
    const existing = await prisma.alerte.findFirst({
      where: { id: alerteId, utilisateurId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ message: "Alerte introuvable." });
    }

    await prisma.alerte.delete({ where: { id: alerteId } });
    return res.json({ message: "Alerte supprimée avec succès." });
  } catch (error) {
    console.error("Erreur deleteAlerte:", error);
    return res.status(500).json({ message: "Erreur lors de la suppression de l'alerte." });
  }
};

export const checkAlerteTriggers = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const user = await prisma.utilisateur.findUnique({
      where: { id: req.user.id },
      include: {
        region: true,
        alertes: {
          where: { actif: true },
          include: { categorie: true },
        },
      },
    });

    if (!user || user.alertes.length === 0) {
      return res.json({ declenchements: [] });
    }

    const summary = await InflationService.getInflationSummary(user.region.code);
    const catMap = new Map(summary.categories.map((c) => [c.categorieId, c]));

    const declenchements = [];

    for (const alerte of user.alertes) {
      const catStats = catMap.get(alerte.categorieId);
      if (catStats) {
        const variationObservée = catStats.var1M;
        if (variationObservée >= alerte.seuilVariation) {
          declenchements.push({
            alerteId: alerte.id,
            categorieNom: alerte.categorie.nom,
            icone: alerte.categorie.icone,
            seuilConfigure: alerte.seuilVariation,
            variationObservee: variationObservée,
            region: user.region.nom,
            message: `⚠️ Alerte Hausse de Prix : L'inflation sur "${alerte.categorie.nom}" a atteint +${variationObservée}% sur 1 mois (seuil défini : +${alerte.seuilVariation}%).`,
            date: new Date().toISOString(),
          });
        }
      }
    }

    return res.json({ declenchements });
  } catch (error) {
    console.error("Erreur checkAlerteTriggers:", error);
    return res.status(500).json({ message: "Erreur lors de l'évaluation des alertes." });
  }
};
