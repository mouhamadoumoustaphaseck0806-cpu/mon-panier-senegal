import { Router } from "express";
import { getInflationSummary, getRegionalComparison } from "../controllers/statsController.js";

const router = Router();

router.get("/stats/summary", getInflationSummary);
router.get("/stats/comparison", getRegionalComparison);

export default router;
