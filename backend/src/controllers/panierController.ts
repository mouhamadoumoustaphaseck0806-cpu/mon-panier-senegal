import type { Request, Response } from "express";
import prisma from "../prismaClient.js";
import type { AuthRequest } from "../middleware/auth.js";
import { InflationService } from "../services/inflationCalculator.js";

export const getUserPaniers = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const paniers = await prisma.panierUtilisateur.findMany({
      where: { utilisateurId: req.user.id },
      include: {
        lignes: {
          include: { categorie: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json(paniers);
  } catch (error) {
    console.error("Erreur getUserPaniers:", error);
    return res.status(500).json({ message: "Erreur lors de la récupération des paniers." });
  }
};

export const getPanierById = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const panierId = Number(req.params.id);
    const panier = await prisma.panierUtilisateur.findFirst({
      where: { id: panierId, utilisateurId: req.user.id },
      include: {
        lignes: {
          include: { categorie: true },
        },
      },
    });

    if (!panier) {
      return res.status(404).json({ message: "Panier introuvable." });
    }

    return res.json(panier);
  } catch (error) {
    console.error("Erreur getPanierById:", error);
    return res.status(500).json({ message: "Erreur lors de la récupération du panier." });
  }
};

export const createPanier = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const { nomPanier, lignes } = req.body;

    const panier = await prisma.panierUtilisateur.create({
      data: {
        utilisateurId: req.user.id,
        nomPanier: nomPanier.trim(),
        lignes: {
          create: lignes.map((l: any) => ({
            categorieId: Number(l.categorieId),
            quantiteEstimee: Number(l.quantiteEstimee || 1),
            budgetAlloue: Number(l.budgetAlloue),
          })),
        },
      },
      include: {
        lignes: {
          include: { categorie: true },
        },
      },
    });

    return res.status(201).json({
      message: "Panier créé avec succès.",
      panier,
    });
  } catch (error) {
    console.error("Erreur createPanier:", error);
    return res.status(500).json({ message: "Erreur lors de la création du panier." });
  }
};

export const updatePanier = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const panierId = Number(req.params.id);
    const existing = await prisma.panierUtilisateur.findFirst({
      where: { id: panierId, utilisateurId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ message: "Panier introuvable." });
    }

    const { nomPanier, lignes } = req.body;

    // Si on met à jour les lignes, on remplace
    if (lignes && Array.isArray(lignes)) {
      await prisma.lignePanier.deleteMany({ where: { panierId } });
      await prisma.lignePanier.createMany({
        data: lignes.map((l: any) => ({
          panierId,
          categorieId: Number(l.categorieId),
          quantiteEstimee: Number(l.quantiteEstimee || 1),
          budgetAlloue: Number(l.budgetAlloue),
        })),
      });
    }

    const updated = await prisma.panierUtilisateur.update({
      where: { id: panierId },
      data: {
        nomPanier: nomPanier ? nomPanier.trim() : existing.nomPanier,
      },
      include: {
        lignes: {
          include: { categorie: true },
        },
      },
    });

    return res.json({
      message: "Panier mis à jour.",
      panier: updated,
    });
  } catch (error) {
    console.error("Erreur updatePanier:", error);
    return res.status(500).json({ message: "Erreur lors de la modification du panier." });
  }
};

export const deletePanier = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const panierId = Number(req.params.id);
    const existing = await prisma.panierUtilisateur.findFirst({
      where: { id: panierId, utilisateurId: req.user.id },
    });

    if (!existing) {
      return res.status(404).json({ message: "Panier introuvable." });
    }

    await prisma.lignePanier.deleteMany({ where: { panierId } });
    await prisma.panierUtilisateur.delete({ where: { id: panierId } });

    return res.json({ message: "Panier supprimé avec succès." });
  } catch (error) {
    console.error("Erreur deletePanier:", error);
    return res.status(500).json({ message: "Erreur lors de la suppression du panier." });
  }
};

export const simulatePanier = async (req: Request, res: Response) => {
  try {
    const { regionCode, lignes } = (req as any).body;
    const result = await InflationService.simulateBasket(regionCode, lignes);
    return res.json(result);
  } catch (error: any) {
    console.error("Erreur simulatePanier:", error);
    return res.status(500).json({ message: error.message || "Erreur lors de la simulation." });
  }
};
