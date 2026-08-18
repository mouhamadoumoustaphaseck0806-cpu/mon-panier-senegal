import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../prismaClient.js";
import type { AuthRequest } from "../middleware/auth.js";

const generateToken = (userId: number, email: string, role: string) => {
  const jwtSecret = process.env.JWT_SECRET || "super_secret_key_panier_senegal_2026";
  return jwt.sign({ userId, email, role }, jwtSecret, { expiresIn: "7d" });
};

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, nom, regionId } = req.body;

    const normalizedEmail = String(email).toLowerCase().trim();

    const existingUser = await prisma.utilisateur.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Cet email est déjà utilisé.",
      });
    }

    const regId = Number(regionId);
    if (isNaN(regId)) {
      return res.status(400).json({ message: "Identifiant de région invalide." });
    }

    const region = await prisma.region.findUnique({
      where: { id: regId },
    });

    if (!region) {
      return res.status(400).json({ message: "La région sélectionnée n'existe pas." });
    }

    const salt = await bcrypt.genSalt(10);
    const motDePasseHash = await bcrypt.hash(password, salt);

    const user = await prisma.utilisateur.create({
      data: {
        email: normalizedEmail,
        nom: String(nom).trim(),
        motDePasseHash,
        regionId: regId,
        role: "USER",
      },
      include: {
        region: true,
      },
    });

    const token = generateToken(user.id, user.email, user.role);

    return res.status(201).json({
      message: "Utilisateur créé avec succès.",
      token,
      user: {
        id: user.id,
        email: user.email,
        nom: user.nom,
        role: user.role,
        region: user.region,
      },
    });
  } catch (error) {
    console.error("Erreur register:", error);
    return res.status(500).json({ message: "Erreur lors de l'inscription." });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = String(email).toLowerCase().trim();

    const user = await prisma.utilisateur.findUnique({
      where: { email: normalizedEmail },
      include: {
        region: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.motDePasseHash);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect.",
      });
    }

    const token = generateToken(user.id, user.email, user.role);

    return res.status(200).json({
      message: "Connexion réussie.",
      token,
      user: {
        id: user.id,
        email: user.email,
        nom: user.nom,
        role: user.role,
        region: user.region,
      },
    });
  } catch (error) {
    console.error("Erreur login:", error);
    return res.status(500).json({ message: "Erreur lors de la connexion." });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const user = await prisma.utilisateur.findUnique({
      where: { id: req.user.id },
      include: { region: true },
    });

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    return res.json({
      id: user.id,
      email: user.email,
      nom: user.nom,
      role: user.role,
      region: user.region,
      createdAt: user.createdAt,
    });
  } catch (error) {
    console.error("Erreur getMe:", error);
    return res.status(500).json({ message: "Erreur lors de la récupération du profil." });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    const { nom, regionId, currentPassword, newPassword } = req.body;
    const updateData: any = {};

    if (nom) updateData.nom = String(nom).trim();
    if (regionId) {
      const regId = Number(regionId);
      const reg = await prisma.region.findUnique({ where: { id: regId } });
      if (!reg) {
        return res.status(400).json({ message: "Région invalide." });
      }
      updateData.regionId = regId;
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: "Le mot de passe actuel est requis pour changer de mot de passe." });
      }
      const existingUser = await prisma.utilisateur.findUnique({
        where: { id: req.user.id },
      });
      const valid = await bcrypt.compare(currentPassword, existingUser!.motDePasseHash);
      if (!valid) {
        return res.status(400).json({ message: "Mot de passe actuel incorrect." });
      }
      const salt = await bcrypt.genSalt(10);
      updateData.motDePasseHash = await bcrypt.hash(newPassword, salt);
    }

    const updated = await prisma.utilisateur.update({
      where: { id: req.user.id },
      data: updateData,
      include: { region: true },
    });

    return res.json({
      message: "Profil mis à jour avec succès.",
      user: {
        id: updated.id,
        email: updated.email,
        nom: updated.nom,
        role: updated.role,
        region: updated.region,
      },
    });
  } catch (error) {
    console.error("Erreur updateProfile:", error);
    return res.status(500).json({ message: "Erreur lors de la mise à jour du profil." });
  }
};
