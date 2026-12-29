import "server-only";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { getEnv } from "@/lib/env";
import * as schema from "@/lib/db/schema";

const connect = () =>
  drizzle(postgres(getEnv().databaseUrl, { max: 1, prepare: false }), { schema });

// Kept on globalThis so hot reloads in development reuse one connection.
const globalForDb = globalThis as unknown as {
  db?: ReturnType<typeof connect>;
};

/** Connects on first use, so a build does not need a database. */
export function getDb() {
  return (globalForDb.db ??= connect());
}

export { schema };
