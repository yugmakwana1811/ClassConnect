import "server-only";
import { PrismaClient } from "@prisma/client";
import { withDatabaseTimeouts } from "./database-url";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const runtimeDatabaseUrl = withDatabaseTimeouts(process.env.DATABASE_URL);
export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(runtimeDatabaseUrl ? { datasourceUrl: runtimeDatabaseUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

export async function checkDatabaseConnection() {
  try {
    await db.$queryRaw`SELECT 1`;
    return { ok: true as const };
  } catch (error) {
    console.error(
      "[EduGrade] Database health check failed",
      error instanceof Error ? error.message : "Unknown database error",
    );
    return { ok: false as const };
  }
}
