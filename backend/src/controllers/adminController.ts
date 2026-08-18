import type { Response } from "express";
import prisma from "../prismaClient.js";
import type { AuthRequest } from "../middleware/auth.js";

export const getAdminStats = async (_req: AuthRequest, res: Response) => {
  try {
    const [totalUsers, totalPaniers, totalAlertes, totalIndices, totalRegions, totalCategories] =
      await Promise.all([
        prisma.utilisateur.count(),
        prisma.panierUtilisateur.count(),
        prisma.alerte.count(),
        prisma.prixIndice.count(),
        prisma.region.count(),
        prisma.categorieDepense.count(),
      ]);

    const latestIndices = await prisma.prixIndice.findMany({
      orderBy: [{ annee: "desc" }, { mois: "desc" }],
      take: 5,
      include: { region: true, categorie: true },
    });

    const usersByRegion = await prisma.utilisateur.groupBy({
      by: ["regionId"],
      _count: { id: true },
    });

    const regions = await prisma.region.findMany();
    const regionNameMap = new Map(regions.map((r) => [r.id, r.nom]));

    const usersRepartition = usersByRegion.map((u) => ({
      regionNom: regionNameMap.get(u.regionId) || "Autre",
      utilisateursCount: u._count.id,
    }));

    return res.json({
      statistiques: {
        totalUsers,
        totalPaniers,
        totalAlertes,
        totalIndices,
        totalRegions,
        totalCategories,
      },
      latestIndices,
      usersRepartition,
    });
  } catch (error) {
    console.error("Erreur getAdminStats:", error);
    return res.status(500).json({ message: "Erreur lors de la récupération des statistiques admin." });
  }
};

export const getAdminUsers = async (_req: AuthRequest, res: Response) => {
  try {
    const users = await prisma.utilisateur.findMany({
      include: {
        region: true,
        _count: {
          select: {
            paniers: true,
            alertes: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const safeUsers = users.map((u) => ({
      id: u.id,
      email: u.email,
      nom: u.nom,
      role: u.role,
      region: u.region,
      totalPaniers: u._count.paniers,
      totalAlertes: u._count.alertes,
      createdAt: u.createdAt,
    }));

    return res.json(safeUsers);
  } catch (error) {
    console.error("Erreur getAdminUsers:", error);
    return res.status(500).json({ message: "Erreur lors de la récupération des utilisateurs." });
  }
};

export const deleteAdminUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = Number(req.params.id);

    if (req.user?.id === userId) {
      return res.status(400).json({ message: "Vous ne pouvez pas supprimer votre propre compte admin." });
    }

    const user = await prisma.utilisateur.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    await prisma.lignePanier.deleteMany({
      where: { panier: { utilisateurId: userId } },
    });
    await prisma.panierUtilisateur.deleteMany({ where: { utilisateurId: userId } });
    await prisma.alerte.deleteMany({ where: { utilisateurId: userId } });
    await prisma.utilisateur.delete({ where: { id: userId } });

    return res.json({ message: `Compte ${user.email} supprimé avec succès.` });
  } catch (error) {
    console.error("Erreur deleteAdminUser:", error);
    return res.status(500).json({ message: "Erreur lors de la suppression de l'utilisateur." });
  }
};

export const importIndicesData = async (req: AuthRequest, res: Response) => {
  try {
    const { items } = req.body; // Array of { regionCode, categorieId, mois, annee, valeurIndice, source }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Veuillez fournir un tableau 'items' d'indices valide." });
    }

    let insertedCount = 0;

    for (const item of items) {
      const { regionCode, categorieId, mois, annee, valeurIndice, source } = item;

      if (!regionCode || !categorieId || !mois || !annee || !valeurIndice) {
        continue;
      }

      // Upsert: chercher si existe déjà
      const existing = await prisma.prixIndice.findFirst({
        where: {
          regionCode,
          categorieId: Number(categorieId),
          mois: Number(mois),
          annee: Number(annee),
        },
      });

      if (existing) {
        await prisma.prixIndice.update({
          where: { id: existing.id },
          data: {
            valeurIndice: Number(valeurIndice),
            source: source || "Import Admin ANSD",
          },
        });
      } else {
        await prisma.prixIndice.create({
          data: {
            regionCode,
            categorieId: Number(categorieId),
            mois: Number(mois),
            annee: Number(annee),
            valeurIndice: Number(valeurIndice),
            source: source || "Import Admin ANSD",
          },
        });
      }
      insertedCount++;
    }

    return res.status(201).json({
      message: `Importation réussie : ${insertedCount} indices mis à jour ou ajoutés.`,
      count: insertedCount,
    });
  } catch (error) {
    console.error("Erreur importIndicesData:", error);
    return res.status(500).json({ message: "Erreur lors de l'importation des données." });
  }
};
