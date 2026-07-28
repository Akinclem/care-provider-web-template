import { PrismaClient } from "../generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

const connectionString = process.env.DATABASE_URL?.replace(/^["']|["']$/g, '');

// Supabase pgBouncer (transaction pooler) requires:
// - ssl: required (enforce TLS)
// - connectionTimeoutMillis: fail fast rather than hang
// - idleTimeoutMillis: shorter than pgBouncer's server_idle_timeout (600 s default)
// - max: keep pool small for serverless — each function invocation gets its own pool
const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false }, // Supabase uses a self-signed CA on the pooler
  max: 5,
  connectionTimeoutMillis: 10_000,  // fail after 10 s if can't connect
  idleTimeoutMillis: 30_000,        // release idle connections after 30 s
  allowExitOnIdle: true,
});

// Log pool errors so they appear in Netlify function logs
pool.on("error", (err) => {
  console.error("[prisma] pg pool error:", err.message);
});

const adapter = new PrismaPg(pool);

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
