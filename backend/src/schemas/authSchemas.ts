import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("L'adresse email est invalide."),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères."),
  nom: z.string().min(2, "Le nom doit contenir au moins 2 caractères."),
  regionId: z.coerce.number().int().positive("Veuillez sélectionner une région valide."),
});

export const loginSchema = z.object({
  email: z.string().email("L'adresse email est invalide."),
  password: z.string().min(1, "Le mot de passe est requis."),
});

export const updateProfileSchema = z.object({
  nom: z.string().min(2, "Le nom doit contenir au moins 2 caractères.").optional(),
  regionId: z.coerce.number().int().positive().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, "Le nouveau mot de passe doit contenir au moins 6 caractères.").optional(),
});
