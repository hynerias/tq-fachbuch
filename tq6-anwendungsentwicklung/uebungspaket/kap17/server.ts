import { app } from "./app.ts";
import { imSpeicher } from "./bestellungen.repository.ts";

const server = app(imSpeicher()).listen(53000, () => console.log("bereit"));
process.on("SIGTERM", () => {
  console.log("mache Feierabend");
  server.close(() => process.exit(0));
});
