import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import prisma from "../prismaClient.js";

export interface AuthenticatedUser {
  id: number;
  email: string;
  nom: string;
  role: "USER" | "ADMIN";
  regionId: number;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}

export const authenticateToken = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    if (!token) {
      return res.status(401).json({ message: "Accès refusé. Jeton d'authentification requis." });
    }

    const jwtSecret = process.env.JWT_SECRET || "super_secret_key_panier_senegal_2026";
    const payload = jwt.verify(token, jwtSecret) as { userId: number; email: string; role: string };

    const user = await prisma.utilisateur.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, nom: true, role: true, regionId: true },
    });

    if (!user) {
      return res.status(401).json({ message: "Utilisateur non trouvé ou compte supprimé." });
    }

    req.user = user as AuthenticatedUser;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Jeton d'authentification invalide ou expiré." });
  }
};

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Accès interdit. Droits administrateur requis." });
  }
  next();
};
