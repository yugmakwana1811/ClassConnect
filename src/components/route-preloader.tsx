"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function RoutePreloader({ routes }: { routes: string[] }) {
  const router = useRouter();

  useEffect(() => {
    const preload = () => {
      for (const route of routes) router.prefetch(route);
    };
    const canIdle = "requestIdleCallback" in window;
    const idleId = canIdle
      ? window.requestIdleCallback(preload, { timeout: 500 })
      : window.setTimeout(preload, 80);
    return () => {
      if (canIdle) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
    };
  }, [router, routes]);

  return null;
}
