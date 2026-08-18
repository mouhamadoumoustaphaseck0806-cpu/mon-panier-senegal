import { Router } from "express";
import {
  getUserAlertes,
  createAlerte,
  updateAlerte,
  deleteAlerte,
  checkAlerteTriggers,
} from "../controllers/alerteController.js";
import { authenticateToken } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { createAlerteSchema, updateAlerteSchema } from "../schemas/alerteSchemas.js";

const router = Router();

router.get("/alertes", authenticateToken, getUserAlertes);
router.get("/alertes/check", authenticateToken, checkAlerteTriggers);
router.post("/alertes", authenticateToken, validateBody(createAlerteSchema), createAlerte);
router.put("/alertes/:id", authenticateToken, validateBody(updateAlerteSchema), updateAlerte);
router.delete("/alertes/:id", authenticateToken, deleteAlerte);

export default router;
