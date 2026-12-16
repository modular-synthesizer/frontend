import { writeFile } from "node:fs/promises";

const OUTPUT = "features/shared/contracts/identity/openapi.json";
const baseUrl = process.env.IDENTITY_URL;

if (!baseUrl) {
  console.error("IDENTITY_URL manquante (.env ou environnement).");
  process.exit(1);
}

const url = new URL("docs-json", baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`);
const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });

if (!response.ok) {
  console.error(`${url} → HTTP ${response.status}`);
  process.exit(1);
}

const document = await response.json();
await writeFile(OUTPUT, `${JSON.stringify(document, null, 2)}\n`);
console.log(`${OUTPUT} écrit (version ${document.info?.version ?? "inconnue"}).`);