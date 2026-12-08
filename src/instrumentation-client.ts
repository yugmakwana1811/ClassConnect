/**
 * Start a lightweight database warm-up before React hydrates.
 * This runs after the document loads and does not block the first paint.
 */
const runDatabaseWarmup = () => {
  void fetch("/api/health", {
    method: "GET",
    cache: "no-store",
    credentials: "same-origin",
    keepalive: true,
  }).catch(() => {
    // The normal request path will retry if the database is still waking.
  });
};

const idleWindow = window as Window & {
  requestIdleCallback?: (
    callback: () => void,
    options?: { timeout?: number },
  ) => number;
};

if (typeof window !== "undefined") {
  if (idleWindow.requestIdleCallback) {
    idleWindow.requestIdleCallback(runDatabaseWarmup, { timeout: 1400 });
  } else {
    window.setTimeout(runDatabaseWarmup, 700);
  }
}
