"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";
import type { ReactNode } from "react";
import { FloatingTooltip } from "./floating-tooltip";

export function AppNavLink({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const prefetchRoute = useCallback(() => {
    router.prefetch(href);
  }, [href, router]);
  const isOverview = href === "/teacher" || href === "/student";
  const active = isOverview ? pathname === href : pathname.startsWith(href);

  const link = (
    <Link
      className="nav-link"
      href={href}
      prefetch={false}
      onPointerEnter={prefetchRoute}
      onFocus={prefetchRoute}
      aria-label={label}
      aria-current={active ? "page" : undefined}
    >
      <span className="nav-icon" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
    </Link>
  );

  return (
    <FloatingTooltip
      className="nav-floating-tooltip"
      content={label}
      placement="right"
      showWhen="(min-width: 861px) and (max-width: 1080px)"
    >
      {link}
    </FloatingTooltip>
  );
}
