import { Router } from "express";
import { getIndices, exportIndicesCSV } from "../controllers/indicesController.js";
import { validateQuery } from "../middleware/validate.js";
import { queryIndicesSchema } from "../schemas/indicesSchemas.js";

const router = Router();

router.get("/indices", validateQuery(queryIndicesSchema), getIndices);
router.get("/indices/export", exportIndicesCSV);

export default router;
