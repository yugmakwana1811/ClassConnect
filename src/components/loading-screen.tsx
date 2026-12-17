import { BookOpen } from "lucide-react";

export function LoadingScreen({
  compact = false,
}: {
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="route-loading" role="status" aria-live="polite" aria-busy="true">
        <span className="route-loading-indicator" aria-hidden="true" />
        <span>Getting your classroom ready…</span>
      </div>
    );
  }

  return (
    <div className="loading-screen cc-loading-screen" role="status" aria-live="polite" aria-busy="true">
      <div className="cc-loading-panel">
        <div className="cc-loading-brand">
          <span className="cc-loading-symbol"><BookOpen size={23} /></span>
          <span>Class Connect</span>
        </div>
        <div className="cc-loading-rule" aria-hidden="true"><span /></div>
        <strong>Setting out your classroom</strong>
        <span className="cc-loading-caption">Your classes and tools are on their way.</span>
        <div className="cc-loading-dots" aria-hidden="true"><i /><i /><i /></div>
        <span className="sr-only">Loading Class Connect. Please wait.</span>
      </div>
    </div>
  );
}
