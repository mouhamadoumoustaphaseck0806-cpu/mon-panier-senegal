import { Router } from "express";
import {
  getUserPaniers,
  getPanierById,
  createPanier,
  updatePanier,
  deletePanier,
  simulatePanier,
} from "../controllers/panierController.js";
import { authenticateToken } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { createPanierSchema, updatePanierSchema, simulatePanierSchema } from "../schemas/panierSchemas.js";

const router = Router();

// Simulation publique (accessible avec ou sans compte)
router.post("/paniers/simulate", validateBody(simulatePanierSchema), simulatePanier);

// Gestion des paniers de l'utilisateur connecté
router.get("/paniers", authenticateToken, getUserPaniers);
router.get("/paniers/:id", authenticateToken, getPanierById);
router.post("/paniers", authenticateToken, validateBody(createPanierSchema), createPanier);
router.put("/paniers/:id", authenticateToken, validateBody(updatePanierSchema), updatePanier);
router.delete("/paniers/:id", authenticateToken, deletePanier);

export default router;
