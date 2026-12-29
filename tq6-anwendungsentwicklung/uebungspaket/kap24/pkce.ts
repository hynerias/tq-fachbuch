import { createHash, randomBytes } from "node:crypto";

const verifier  = randomBytes(32).toString("base64url");             // bleibt im Shop
const challenge = createHash("sha256").update(verifier).digest("base64url");

console.log("bleibt im Shop:         ", verifier);
console.log("reist durch den Browser:", challenge);
