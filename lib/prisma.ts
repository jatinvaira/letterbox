import { Prisma, PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

const DB_UNAVAILABLE_CODES = new Set(["P1000", "P1001", "P1002", "P1008", "P1017", "P2024"]);

export function isDatabaseUnavailableError(error: unknown): boolean {
  if (!error) return false;

  if (error instanceof Prisma.PrismaClientInitializationError) {
    return true;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (DB_UNAVAILABLE_CODES.has(error.code)) {
      return true;
    }
  }

  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();

  return (
    message.includes("can't reach database server") ||
    message.includes("connection") ||
    message.includes("econnrefused") ||
    message.includes("etimedout") ||
    message.includes("timeout") ||
    message.includes("paused") ||
    message.includes("tenant or user not found") ||
    message.includes("server closed the connection") ||
    message.includes("prepared statement")
  );
}

export async function checkDatabaseHealth(timeoutMs = 5000): Promise<{
  ok: boolean;
  latencyMs: number;
  error?: string;
}> {
  const start = Date.now();
  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Database health check timed out")), timeoutMs)
      ),
    ]);
    return { ok: true, latencyMs: Date.now() - start };
  } catch (error) {
    const raw = error instanceof Error ? error.message : "Database unavailable";
    return {
      ok: false,
      latencyMs: Date.now() - start,
      error: raw.split("\n")[0].slice(0, 180),
    };
  }
}
