// Der Entwurf des Neffen. ABSICHTLICH FEHLERHAFT. Nicht starten, sondern lesen.
import cors from "cors";
import express from "express";
import pg from "pg";

const db = new pg.Pool({ host: "db", user: "postgres", password: process.env.DB_PASSWORT });
const app = express();
app.use(express.json());
app.use(cors({ origin: "*" }));
app.get("/termine", async (req, res) => {
  const r = await db.query("SELECT * FROM termine WHERE tag = '" + req.query.tag + "'");
  res.json(r.rows);                       // Name, Telefon, Gerät, Notiz
});
app.post("/termine", async (req, res) => {
  const frei = await db.query("SELECT count(*) FROM termine WHERE tag=$1 AND tisch=$2",
    [req.body.tag, req.body.tisch]);
  if (frei.rows[0].count < 6) {
    await db.query("INSERT INTO termine (tag, tisch, name, telefon, geraet, notiz) " +
      "VALUES ($1,$2,$3,$4,$5,$6)", Object.values(req.body));
  }
  res.status(200).json({ ok: true });
});
app.delete("/termine/:id", async (req, res) => {
  await db.query("DELETE FROM termine WHERE id=$1", [req.params.id]);
  res.json({ ok: true });
});
app.listen(3000);
