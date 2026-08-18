import { Router } from "express";
import {
  getAdminStats,
  getAdminUsers,
  deleteAdminUser,
  importIndicesData,
} from "../controllers/adminController.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/admin/stats", authenticateToken, requireAdmin, getAdminStats);
router.get("/admin/users", authenticateToken, requireAdmin, getAdminUsers);
router.delete("/admin/users/:id", authenticateToken, requireAdmin, deleteAdminUser);
router.post("/admin/import", authenticateToken, requireAdmin, importIndicesData);

export default router;
