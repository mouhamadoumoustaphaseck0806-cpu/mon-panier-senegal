import { Router } from "express";
import { login, register, getMe, updateProfile } from "../controllers/authController.js";
import { authenticateToken } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { registerSchema, loginSchema, updateProfileSchema } from "../schemas/authSchemas.js";
import rateLimit from "express-rate-limit";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { message: "Trop de tentatives de connexion/inscription. Veuillez réessayer plus tard." },
  standardHeaders: true,
  legacyHeaders: false,
});

const router = Router();

router.post("/register", authLimiter, validateBody(registerSchema), register);
router.post("/login", authLimiter, validateBody(loginSchema), login);
router.get("/me", authenticateToken, getMe);
router.put("/profile", authenticateToken, validateBody(updateProfileSchema), updateProfile);

export default router;
