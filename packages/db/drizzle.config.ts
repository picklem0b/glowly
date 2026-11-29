import { defineConfig } from "drizzle-kit";

import { loadRootEnv, rootEnvPath } from "./src/env";

loadRootEnv();

if (!process.env.DATABASE_URL) {
  throw new Error(
    `DATABASE_URL is not set. Copy .env.example to ${rootEnvPath} (repo root) and paste your Neon connection string.`,
  );
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL },
  verbose: true,
  strict: true,
});
