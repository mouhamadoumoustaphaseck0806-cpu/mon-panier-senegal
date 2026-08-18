import { z } from "zod";

export const createAlerteSchema = z.object({
  categorieId: z.coerce.number().int().positive("La catégorie est requise."),
  seuilVariation: z.coerce.number().min(0.1, "Le seuil de variation doit être d'au moins 0.1%."),
  actif: z.boolean().default(true),
});

export const updateAlerteSchema = z.object({
  seuilVariation: z.coerce.number().min(0.1).optional(),
  actif: z.boolean().optional(),
});
