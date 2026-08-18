import { Router } from "express";
import { getRegions, getCategories } from "../controllers/regionController.js";

const router = Router();

router.get("/regions", getRegions);
router.get("/categories", getCategories);

export default router;
