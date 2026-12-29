import * as z from "zod";

const Einstellungen = z.object({
  DATABASE_URL: z.url(),
  ZAHLUNG_SCHLUESSEL: z.string().min(20),
  PORT: z.coerce.number().int().default(3000),
});
// Im Programm: export const einstellungen = lade(process.env);
export const lade = (umgebung: Record<string, string | undefined>) => Einstellungen.parse(umgebung);
