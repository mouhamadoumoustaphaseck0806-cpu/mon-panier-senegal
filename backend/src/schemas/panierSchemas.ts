import { z } from "zod";

export const lignePanierInputSchema = z.object({
  categorieId: z.coerce.number().int().positive("Identifiant de catégorie invalide."),
  quantiteEstimee: z.coerce.number().positive("La quantité doit être supérieure à 0.").default(1),
  budgetAlloue: z.coerce.number().min(0, "Le budget alloué doit être positif ou nul."),
});

export const createPanierSchema = z.object({
  nomPanier: z.string().min(2, "Le nom du panier doit contenir au moins 2 caractères."),
  lignes: z.array(lignePanierInputSchema).min(1, "Le panier doit contenir au moins une catégorie."),
});

export const updatePanierSchema = z.object({
  nomPanier: z.string().min(2).optional(),
  lignes: z.array(lignePanierInputSchema).optional(),
});

export const simulatePanierSchema = z.object({
  regionCode: z.string().min(2, "Le code région est requis (ex: DKR)."),
  lignes: z.array(lignePanierInputSchema).min(1, "Veuillez fournir au moins une ligne de panier pour la simulation."),
});
