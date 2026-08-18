import type { Request, Response, NextFunction } from "express";
import { ZodError, type ZodType } from "zod";

export const validateBody = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      (req as any).body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        }));
        return res.status(400).json({
          message: "Données de formulaire invalides.",
          errors: issues,
        });
      }
      next(error);
    }
  };
};

export const validateQuery = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      (req as any).query = schema.parse(req.query);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        }));
        return res.status(400).json({
          message: "Paramètres d'URL invalides.",
          errors: issues,
        });
      }
      next(error);
    }
  };
};
