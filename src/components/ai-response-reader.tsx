"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";

export function AIResponseReader({ content }: { content: string }) {
  const lines = useMemo(() => content.split("\n"), [content]);
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setVisibleLines((current) => {
        if (current >= lines.length) {
          window.clearInterval(timer);
          return current;
        }
        return current + 1;
      });
    }, 34);
    return () => window.clearInterval(timer);
  }, [lines]);

  const replay = () => setVisibleLines(0);
  const done = visibleLines >= lines.length;

  return (
    <div className="ai-reader" aria-live="polite">
      <div className="ai-reader-bar">
        <span className="ai-reader-orb"><Sparkles size={15} /></span>
        <span>
          <strong>Class Connect is thinking</strong>
          <small>{done ? "Complete · review before using" : "Reading your guide line by line"}</small>
        </span>
        {done && (
          <button type="button" className="icon-button" onClick={replay} aria-label="Replay AI response">
            <RotateCcw size={15} />
          </button>
        )}
      </div>
      <pre className="ai-reader-copy">{lines.slice(0, visibleLines).join("\n")}{!done && <span className="ai-reader-cursor" aria-hidden="true">▋</span>}</pre>
    </div>
  );
}
