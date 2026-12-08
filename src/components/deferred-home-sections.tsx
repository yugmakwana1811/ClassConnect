"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";

const CinematicInterfaceShowcase = dynamic(
  () =>
    import("./cinematic-interface-showcase").then(
      (module) => module.CinematicInterfaceShowcase,
    ),
  { ssr: false },
);

const FeatureAtlas = dynamic(
  () => import("./feature-atlas").then((module) => module.FeatureAtlas),
  { ssr: false },
);

const HoverExpand = dynamic(
  () => import("./hover-expand").then((module) => module.HoverExpand),
  { ssr: false },
);

const MotionAccordion = dynamic(
  () =>
    import("./motion-accordion").then((module) => module.MotionAccordion),
  { ssr: false },
);

function DeferredBlock({
  children,
  height,
}: {
  children: ReactNode;
  height: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      const fallback = globalThis.setTimeout(() => setIsReady(true), 0);
      return () => globalThis.clearTimeout(fallback);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "480px 0px", threshold: 0 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ minHeight: isReady ? undefined : height }}>
      {isReady ? (
        children
      ) : (
        <div
          className="deferred-home-placeholder"
          aria-hidden="true"
          style={{ height }}
        />
      )}
    </div>
  );
}

export function DeferredInterfaceTour() {
  return (
    <DeferredBlock height={610}>
      <CinematicInterfaceShowcase />
    </DeferredBlock>
  );
}

export function DeferredFeatureAtlas() {
  return (
    <DeferredBlock height={430}>
      <FeatureAtlas />
    </DeferredBlock>
  );
}

export function DeferredWorkflowGallery({
  items,
}: {
  items: Array<{
    label: string;
    sublabel?: string;
    image: string;
    imageAlt?: string;
    description?: string;
  }>;
}) {
  return (
    <DeferredBlock height={380}>
      <HoverExpand items={items} />
    </DeferredBlock>
  );
}

export function DeferredFaqAccordion({
  items,
}: {
  items: Array<{ question: ReactNode; answer: ReactNode }>;
}) {
  return (
    <DeferredBlock height={390}>
      <MotionAccordion items={items} />
    </DeferredBlock>
  );
}
