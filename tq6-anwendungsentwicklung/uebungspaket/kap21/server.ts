import { erstelleApi } from "./api.ts";

erstelleApi().listen(53006, () => console.log("http://localhost:53006/v1/torten?limit=3"));
