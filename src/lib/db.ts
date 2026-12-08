import "server-only";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { withDatabaseTimeouts } from "./database-url";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Prefer the Neon/Vercel connection string intended for Prisma and fall back
// to DATABASE_URL for local development and non-Vercel deployments.
const connectionString =
  process.env.POSTGRES_PRISMA_URL || process.env.DATABASE_URL;
const runtimeDatabaseUrl = withDatabaseTimeouts(connectionString);
const pool = new Pool({
  connectionString: runtimeDatabaseUrl,
  connectionTimeoutMillis: 5_000,
  idleTimeoutMillis: 30_000,
  max: 5,
});
const adapter = new PrismaPg(pool);

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

function isTransientConnectionError(error: unknown) {
  const message =
    error instanceof Error ? error.message : String(error ?? "Unknown error");
  return /P1001|P1002|P1017|P2024|ECONNRESET|ECONNREFUSED|ETIMEDOUT|can't reach database server|socket hang up|connection terminated unexpectedly|connection closed/i.test(
    message,
  );
}

function wait(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/**
 * Verify the connection before auth or workspace requests need it.
 * Neon may be waking a suspended compute; retry one transient connection
 * failure after a short pause, without retrying writes or business queries.
 */
export async function ensureDatabaseConnection() {
  try {
    await db.$queryRaw`SELECT 1`;
    return;
  } catch (error) {
    if (!isTransientConnectionError(error)) throw error;
    await wait(450);
    await db.$queryRaw`SELECT 1`;
  }
}

export async function checkDatabaseConnection() {
  try {
    await ensureDatabaseConnection();
    return { ok: true as const };
  } catch (error) {
    console.error(
      "[Class Connect] Database health check failed",
      error instanceof Error ? error.message : "Unknown database error",
    );
    return { ok: false as const };
  }
}
