import { defineConfig } from "drizzle-kit";
import * as path from "node:path";

// NOTE: this file deliberately does NOT import resolveDbPath from
// ./server/db. Importing server code here flipped the global
// setInterval/setTimeout overloads in client code (AuthContext refs typed
// NodeJS.Timeout started resolving to the DOM `number` overload — verified
// by bisect 2026-11-28), so the path is resolved inline instead. Keep the
// two copies in sync: PETOPS_DB_PATH > $PETOPS_DATA_DIR/petops.db >
// <cwd>/data/petops.db (see server/db.ts resolveDbPath).
function resolveDbPath(): string {
  if (process.env.PETOPS_DB_PATH) return process.env.PETOPS_DB_PATH;
  const dataDir = process.env.PETOPS_DATA_DIR;
  if (dataDir) return path.join(dataDir, "petops.db");
  return path.join(process.cwd(), "data", "petops.db");
}

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "sqlite",
  dbCredentials: {
    url: process.env.PETOPS_DB_PATH ?? resolveDbPath(),
  },
});
