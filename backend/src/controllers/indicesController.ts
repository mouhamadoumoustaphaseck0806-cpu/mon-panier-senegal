import type { Request, Response } from "express";
import prisma from "../prismaClient.js";

export const getIndices = async (req: Request, res: Response) => {
  try {
    const { regionCode, categorieId, annee, mois } = req.query;

    const where: any = {};
    if (regionCode) where.regionCode = String(regionCode);
    if (categorieId) where.categorieId = Number(categorieId);
    if (annee) where.annee = Number(annee);
    if (mois) where.mois = Number(mois);

    const indices = await prisma.prixIndice.findMany({
      where,
      include: {
        region: true,
        categorie: true,
      },
      orderBy: [
        { annee: "desc" },
        { mois: "desc" },
        { regionCode: "asc" },
      ],
      take: 500,
    });

    return res.json(indices);
  } catch (error) {
    console.error("Erreur getIndices:", error);
    return res.status(500).json({ message: "Erreur lors de la récupération des indices." });
  }
};

export const exportIndicesCSV = async (req: Request, res: Response) => {
  try {
    const { regionCode, categorieId, annee } = req.query;

    const where: any = {};
    if (regionCode) where.regionCode = String(regionCode);
    if (categorieId) where.categorieId = Number(categorieId);
    if (annee) where.annee = Number(annee);

    const indices = await prisma.prixIndice.findMany({
      where,
      include: {
        region: true,
        categorie: true,
      },
      orderBy: [
        { annee: "asc" },
        { mois: "asc" },
        { regionCode: "asc" },
      ],
    });

    // En-têtes CSV
    const headers = [
      "Region_Code",
      "Region_Nom",
      "Categorie_ID",
      "Categorie_Nom",
      "Annee",
      "Mois",
      "Valeur_Indice",
      "Source",
      "Date_Extraction",
    ];

    const rows = indices.map((idx) => [
      `"${idx.regionCode}"`,
      `"${idx.region.nom}"`,
      idx.categorieId,
      `"${idx.categorie.nom}"`,
      idx.annee,
      idx.mois,
      idx.valeurIndice.toFixed(2),
      `"${idx.source || "ANSD"}"`,
      `"${new Date().toISOString()}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="ANSD_Indices_Prix_${new Date().toISOString().slice(0, 10)}.csv"`
    );

    return res.send("\uFEFF" + csvContent); // BOM UTF-8 pour Excel
  } catch (error) {
    console.error("Erreur exportIndicesCSV:", error);
    return res.status(500).json({ message: "Erreur lors de l'export CSV." });
  }
};
