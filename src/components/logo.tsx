import Link from "next/link";
import { BookOpen } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`brand-logo${light ? " brand-logo-light" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        <BookOpen size={20} strokeWidth={1.9} />
      </span>
      <span className="brand-wordmark">Class Connect</span>
    </Link>
  );
}
