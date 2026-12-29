// Kapitel 20: Herrn Hansens Karteikasten in MongoDB
import { MongoClient } from "mongodb";

const kunde = new MongoClient(process.env.MONGO_URL ?? "mongodb://localhost:57017",
  { serverSelectionTimeoutMS: 3000 });
const db = kunde.db("uebung");
await db.dropDatabase();
const rezepte = db.collection("rezepte");
const plan = db.collection("plan");

await rezepte.insertMany([
  { _id: "kirsch", name: "Schwarzwälder Kirsch", art: "torte",
    zutaten: [{ was: "Sahne", g: 800 }, { was: "Kirschen", g: 700 },
              { was: "Mehl", g: 150 }],
    schichten: [{ hoehe: 2, was: "Biskuit" }] },
  { _id: "butter", name: "Butterkuchen", art: "blech",
    zutaten: [{ was: "Mehl", g: 1000 }, { was: "Butter", g: 500 }],
    ruhezeitMinuten: 60 },
  { _id: "franz", name: "Franzbrötchen", art: "klein",
    zutaten: [{ was: "Mehl", g: 500 }, { was: "Butter", g: 250 }],
    hinweis: "Zimt nicht sparen" },
]);

console.log("Mit Butter:");
console.log(
  await rezepte.find({ "zutaten.was": "Butter" }, { projection: { name: 1 } }).toArray()
);

await plan.insertMany([
  { tag: "2030-10-11", rezept: "kirsch", anzahl: 4 },
  { tag: "2030-10-11", rezept: "butter", anzahl: 3 },
  { tag: "2030-10-11", rezept: "franz", anzahl: 10 },
]);
console.log("Einkaufszettel für Freitag:");
console.log(
  await plan.aggregate([
    { $match: { tag: "2030-10-11" } },
    { $lookup: { from: "rezepte", localField: "rezept", foreignField: "_id", as: "r" } },
    { $unwind: "$r" },
    { $unwind: "$r.zutaten" },
    { $group: { _id: "$r.zutaten.was",
                gramm: { $sum: { $multiply: ["$anzahl", "$r.zutaten.g"] } } } },
    { $sort: { gramm: -1 } },
  ]).toArray()
);

await db.command({ collMod: "rezepte", validator: { $jsonSchema: {
  bsonType: "object",
  required: ["name", "art", "zutaten"],
  properties: {
    name: { bsonType: "string" },
    art: { enum: ["torte", "blech", "klein"] },
    zutaten: { bsonType: "array", minItems: 1 },
  },
} } });
try {
  await rezepte.insertOne({ _id: "mohn", nmae: "Mohnkuchen", art: "blech", zutaten: [] });
} catch (fehler) {
  console.log("Tippfehler im Feldnamen:", fehler.message);
}

// NoSQL-Injection: Der Angreifer schickt ein Objekt statt eines Textes.
const konten = db.collection("konten");
await konten.insertOne({ email: "ingrid@shop.example", code: "4711" });
const eingabe = JSON.parse('{ "email": "ingrid@shop.example", "code": { "$ne": null } }');
console.log("ungeprüft:", await konten.findOne(eingabe) ? "drin, ohne den Code zu kennen" : "abgelehnt");
console.log("als Text geprüft:",
  await konten.findOne({ email: String(eingabe.email), code: String(eingabe.code) }) ? "drin" : "abgelehnt");

// Eine Torte, zehn Käufer, ein Dokument
const bestand = db.collection("bestand");
await bestand.insertOne({ _id: "kirsch-2030-10-12", frei: 1 });
async function kaufen() {
  const ergebnis = await bestand.updateOne(
    { _id: "kirsch-2030-10-12", frei: { $gte: 1 } },
    { $inc: { frei: -1 } },
  );
  return ergebnis.modifiedCount;                     // 1 oder 0
}
const kaeufe = await Promise.all(Array.from({ length: 10 }, kaufen));
console.log("Zehn Käufer, verkauft:", kaeufe.filter((n) => n === 1).length);
await kunde.close();
