import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import regionRoutes from "./routes/regionRoutes.js";
import indicesRoutes from "./routes/indicesRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import panierRoutes from "./routes/panierRoutes.js";
import alerteRoutes from "./routes/alerteRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

// Middleware de sécurité et d'infrastructure
app.use(helmet());
app.use(
  cors({
    origin: "*", // En production, restreindre aux domaines autorisés
    credentials: true,
  })
);
app.use(express.json());

// Health check & racine
app.get("/", (_req, res) => {
  res.json({
    nom: "Mon Panier Sénégal API",
    version: "1.0.0",
    description: "API de suivi de l'inflation et du coût de la vie pour l'ANSD",
    status: "online",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Routes API
app.use("/api/auth", authRoutes);
app.use("/api", regionRoutes);
app.use("/api", indicesRoutes);
app.use("/api", statsRoutes);
app.use("/api", panierRoutes);
app.use("/api", alerteRoutes);
app.use("/api", adminRoutes);

// Middleware 404
app.use((_req, res) => {
  res.status(404).json({ message: "Route introuvable sur cette API." });
});

// Gestionnaire d'erreurs global
app.use(errorHandler);

export default app;
