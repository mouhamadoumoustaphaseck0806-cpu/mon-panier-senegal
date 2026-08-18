import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("Endpoints API - Tests d'intégration Express", () => {
  it("GET / retourne les métadonnées de l'API Mon Panier Sénégal", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.body.nom).toBe("Mon Panier Sénégal API");
    expect(res.body.status).toBe("online");
  });

  it("GET /api/health retourne un statut ok et un timestamp", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.timestamp).toBeDefined();
  });

  it("GET /route-inexistante retourne une erreur 404", async () => {
    const res = await request(app).get("/api/inexistant");
    expect(res.status).toBe(404);
    expect(res.body.message).toContain("Route introuvable");
  });

  it("POST /api/auth/login rejette les requêtes avec body invalide", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "bad-email", password: "" });
    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it("POST /api/paniers/simulate rejette une requête sans lignes", async () => {
    const res = await request(app).post("/api/paniers/simulate").send({ regionCode: "DKR", lignes: [] });
    expect(res.status).toBe(400);
  });
});
