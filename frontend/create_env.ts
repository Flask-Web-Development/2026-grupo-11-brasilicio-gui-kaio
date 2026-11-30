import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import dotenv from "dotenv";

const exampleValues = dotenv.parse(readFileSync(".env.example"));
let values = exampleValues;

if (existsSync(".env.local")) values = dotenv.parse(readFileSync(".env.local"));

const toReplace = Object.keys(exampleValues).filter(
  (key) =>
    key !== "SUAP_SYNC_SECRET" && exampleValues[key].includes("generate"),
);

for (const key of toReplace)
  values[key] = randomBytes(64).toString("base64url");

writeFileSync(
  ".env.local",
  Object.entries(values)
    .map(([key, value]) => `${key}=${value}\n`)
    .join(""),
);

console.log(`Generated ${toReplace.join(", ")} in .env.local`);
