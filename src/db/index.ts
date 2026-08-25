import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

// Singleton Drizzle client over Neon's HTTP driver (no persistent
// connection — nothing is sent until the first query). If DATABASE_URL is
// absent at build time we still construct a client against a placeholder
// so imports stay typed and builds succeed; any real query will fail
// loudly, which is the correct behavior for a missing database config.
const databaseUrl = process.env.DATABASE_URL ?? "postgresql://placeholder:placeholder@localhost/db";

export const db = drizzle(neon(databaseUrl), { schema });
