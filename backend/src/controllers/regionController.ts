import type { Request, Response } from "express";
import prisma from "../prismaClient.js";

export const getRegions = async (_req: Request, res: Response) => {
  try {
    const regions = await prisma.region.findMany({
      orderBy: { population: "desc" },
    });
    return res.json(regions);
  } catch (error) {
    console.error("Erreur getRegions:", error);
    return res.status(500).json({ message: "Erreur lors de la récupération des régions." });
  }
};

export const getCategories = async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.categorieDepense.findMany({
      orderBy: { id: "asc" },
    });
    return res.json(categories);
  } catch (error) {
    console.error("Erreur getCategories:", error);
    return res.status(500).json({ message: "Erreur lors de la récupération des catégories." });
  }
};
