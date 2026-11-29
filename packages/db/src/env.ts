import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * The repo keeps a single `.env` at its root, shared by every package.
 *
 * Resolved from this module's own location rather than `process.cwd()`, so the
 * path is found whether a script runs from the repo root or from `packages/db`.
 * (`src/env.ts` → `packages/db` → `packages` → repo root.)
 */
export const rootEnvPath = fileURLToPath(new URL("../../../.env", import.meta.url));

/**
 * Loads the root `.env` into `process.env`.
 *
 * Node never overwrites variables that are already set, so CI secrets and
 * inline `DATABASE_URL=... pnpm db:migrate` take precedence over the file.
 * A missing file is fine: the caller reports which variable it needs.
 */
export function loadRootEnv(): void {
  if (existsSync(rootEnvPath)) {
    process.loadEnvFile(rootEnvPath);
  }
}
