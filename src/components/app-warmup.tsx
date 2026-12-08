"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function AppWarmup({ routes = [] }: { routes?: string[] }) {
  const router = useRouter();
  const routeKey = routes.join("|");

  useEffect(() => {
    const routeList = routeKey.split("|").filter(Boolean);
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;

    if (!routeList.length || connection?.saveData) return;

    let cancelled = false;
    let idleHandle: number | undefined;
    let fallbackTimer: number | undefined;
    const timers: number[] = [];

    const prefetchRoutes = () => {
      if (cancelled) return;

      // Space requests out so route warming stays behind the visible page.
      routeList.forEach((route, index) => {
        const timer = window.setTimeout(() => {
          if (cancelled) return;
          try {
            router.prefetch(route);
          } catch {
            // A failed prefetch must never affect normal navigation.
          }
        }, index * 180);
        timers.push(timer);
      });
    };

    const idleWindow = window as Window & {
      requestIdleCallback?: (
        callback: () => void,
        options?: { timeout?: number },
      ) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    if (idleWindow.requestIdleCallback) {
      idleHandle = idleWindow.requestIdleCallback(prefetchRoutes, {
        timeout: 1800,
      });
    } else {
      fallbackTimer = window.setTimeout(prefetchRoutes, 900);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== undefined) {
        idleWindow.cancelIdleCallback?.(idleHandle);
      }
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
      }
      timers.forEach(window.clearTimeout);
    };
  }, [router, routeKey]);

  return null;
}
