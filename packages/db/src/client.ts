import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import { loadRootEnv, rootEnvPath } from "./env";
import * as schema from "./schema";

loadRootEnv();

export function createDb(databaseUrl = process.env.DATABASE_URL) {
  if (!databaseUrl) {
    throw new Error(
      `DATABASE_URL is not set. Copy .env.example to ${rootEnvPath} (repo root) and paste your Neon connection string.`,
    );
  }
  return drizzle(neon(databaseUrl), { schema });
}

export type Database = ReturnType<typeof createDb>;
