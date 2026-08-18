import { describe, it, expect } from "vitest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { registerSchema, loginSchema } from "../schemas/authSchemas.js";

describe("Authentification & Sécurité - Tests unitaires", () => {
  it("valide les schémas d'inscription corrects et rejette les emails invalides", () => {
    const validData = {
      email: "citoyen@ansd.sn",
      password: "password123",
      nom: "Amadou Diallo",
      regionId: 1,
    };

    const parsed = registerSchema.safeParse(validData);
    expect(parsed.success).toBe(true);

    const invalidEmailData = {
      email: "email-invalide",
      password: "123",
      nom: "A",
      regionId: "invalid",
    };

    const invalidParsed = registerSchema.safeParse(invalidEmailData);
    expect(invalidParsed.success).toBe(false);
  });

  it("valide les identifiants de connexion avec loginSchema", () => {
    const validLogin = { email: "demo@panier.sn", password: "password123" };
    expect(loginSchema.safeParse(validLogin).success).toBe(true);

    const emptyPassword = { email: "demo@panier.sn", password: "" };
    expect(loginSchema.safeParse(emptyPassword).success).toBe(false);
  });

  it("génère et vérifie correctement les hashs bcrypt", async () => {
    const rawPassword = "secretPassword2026";
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(rawPassword, salt);

    expect(hash).not.toBe(rawPassword);
    const matches = await bcrypt.compare(rawPassword, hash);
    expect(matches).toBe(true);

    const wrongMatches = await bcrypt.compare("wrongPassword", hash);
    expect(wrongMatches).toBe(false);
  });

  it("signe et vérifie un jeton JWT avec expiration et claims utilisateur", () => {
    const secret = "test_secret_key";
    const payload = { userId: 42, email: "moussa@sn.org", role: "USER" };

    const token = jwt.sign(payload, secret, { expiresIn: "1h" });
    expect(typeof token).toBe("string");

    const decoded = jwt.verify(token, secret) as any;
    expect(decoded.userId).toBe(42);
    expect(decoded.email).toBe("moussa@sn.org");
    expect(decoded.role).toBe("USER");
  });
});
