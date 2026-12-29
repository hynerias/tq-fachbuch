import type { RequestHandler } from "express";
import * as z from "zod";

export const pruefe = (schema: z.ZodType): RequestHandler => (req, res, next) => {
  const ergebnis = schema.safeParse(req.body);
  if (!ergebnis.success) {
    const fehler = ergebnis.error.issues.map((i) => ({
      feld: i.path.join("."),
      text: i.message,
    }));
    return res.status(422).json({ titel: "Bitte prüfen Sie Ihre Angaben.", fehler });
  }
  res.locals.daten = ergebnis.data;
  next();
};
