import * as z from "zod";

export const Bestellwunsch = z.strictObject({
  filiale: z.enum(["buxtehude", "stade", "jork"]),
  abholtag: z.iso.date(),
  name: z.string().trim().min(1).max(80),
  email: z.email().optional(),
  positionen: z.array(z.strictObject({
    torteId: z.string().regex(/^[a-z0-9-]{1,60}$/),
    stueck: z.int().min(1).max(20),
  })).min(1).max(20),
});

export type Bestellwunsch = z.infer<typeof Bestellwunsch>;
