import { z } from "zod";

export const queryIndicesSchema = z.object({
  regionCode: z.string().optional(),
  categorieId: z.coerce.number().int().positive().optional(),
  annee: z.coerce.number().int().optional(),
  mois: z.coerce.number().int().min(1).max(12).optional(),
});

export const importIndexRowSchema = z.object({
  regionCode: z.string().min(2),
  categorieNom: z.string().min(2),
  mois: z.coerce.number().int().min(1).max(12),
  annee: z.coerce.number().int().min(2000).max(2100),
  valeurIndice: z.coerce.number().positive(),
  source: z.string().optional(),
});
