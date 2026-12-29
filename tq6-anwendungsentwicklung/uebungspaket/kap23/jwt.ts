import { generateKeyPair, jwtVerify, SignJWT } from "jose";

// Nur zum Üben: ein neues Schlüsselpaar bei jedem Start.
const { publicKey, privateKey } = await generateKeyPair("EdDSA");

export async function ausstellen(): Promise<string> {
  const jwt = await new SignJWT({ rolle: "filialleitung" })
    .setProtectedHeader({ alg: "EdDSA" })
    .setSubject("swantje").setIssuer("https://konto.example").setAudience("shop-api")
    .setIssuedAt().setExpirationTime("10m")
    .sign(privateKey);
  return jwt;
}

export async function pruefen(jwt: string) {
  const { payload } = await jwtVerify(jwt, publicKey, {
    issuer: "https://konto.example", audience: "shop-api", algorithms: ["EdDSA"],
  });
  return payload;
}
