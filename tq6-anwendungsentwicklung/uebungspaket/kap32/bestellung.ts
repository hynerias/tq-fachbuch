import express from "express";
import type { Pool } from "pg";

export function erstelleApp(db: Pool) {
  const a = express();
  a.use(express.json());
  a.post("/v1/bestellungen", async (req, res) => {
    const { torte, stueck } = req.body;
    const { rowCount } = await db.query(
      "UPDATE bestand SET frei = frei - $2 WHERE torte = $1 AND frei >= $2", [torte, stueck]);
    if (!rowCount) {
      res.status(409).json({ title: "Diese Torte war gerade die letzte." });
      return;
    }
    res.status(201).json({ torte, stueck });
  });
  return a;
}
