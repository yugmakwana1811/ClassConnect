const MIN_CONNECT_TIMEOUT_SECONDS = 15;
const MIN_POOL_TIMEOUT_SECONDS = 15;

function ensureMinimumTimeout(url: URL, parameter: string, minimum: number) {
  const current = url.searchParams.get(parameter);
  if (current === null || current.trim() === "") {
    url.searchParams.set(parameter, String(minimum));
    return;
  }

  const parsed = Number(current);
  // Prisma treats 0 as unlimited. Preserve that explicit configuration.
  if (Number.isFinite(parsed) && parsed > 0 && parsed < minimum) {
    url.searchParams.set(parameter, String(minimum));
  }
  if (!Number.isFinite(parsed)) {
    url.searchParams.set(parameter, String(minimum));
  }
}

/**
 * Neon can suspend an idle compute. Prisma's default connection-open timeout
 * is 5 seconds, which can expire before a sleeping Neon compute has resumed.
 * Keep a longer default for the runtime client while preserving explicit,
 * more generous settings supplied by the database provider.
 */
export function withDatabaseTimeouts(connectionString: string | undefined) {
  if (!connectionString?.trim()) return connectionString;

  try {
    const url = new URL(connectionString);
    if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") {
      return connectionString;
    }

    ensureMinimumTimeout(url, "connect_timeout", MIN_CONNECT_TIMEOUT_SECONDS);
    ensureMinimumTimeout(url, "pool_timeout", MIN_POOL_TIMEOUT_SECONDS);
    return url.toString();
  } catch {
    // Leave validation and error reporting to Prisma for malformed URLs.
    return connectionString;
  }
}
