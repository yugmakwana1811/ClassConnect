"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";

const thinkingLines = [
  "Reading your request and identifying the goal…",
  "Choosing the clearest structure for your draft…",
  "Building explanations, examples, and practice…",
  "Checking the draft for gaps and useful next steps…",
];

export function AIResponseReader({
  content,
  idleTitle = "AI draft will appear here",
  idleDescription = "Start a generation to watch the reasoning artifacts appear live.",
}: {
  content: string;
  idleTitle?: string;
  idleDescription?: string;
}) {
  const lines = useMemo(() => content.split("\n"), [content]);
  const [visibleLines, setVisibleLines] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [thinkingLinesVisible, setThinkingLinesVisible] = useState(0);

  useEffect(() => {
    const startGeneration = () => {
      setIsGenerating(true);
      setThinkingLinesVisible(0);
      setVisibleLines(0);
    };
    window.addEventListener("class-connect:ai-generation-start", startGeneration);
    return () => window.removeEventListener("class-connect:ai-generation-start", startGeneration);
  }, []);

  useEffect(() => {
    if (!isGenerating || content) return;
    const timer = window.setInterval(() => {
      setThinkingLinesVisible((current) => Math.min(current + 1, thinkingLines.length));
    }, 620);
    return () => window.clearInterval(timer);
  }, [content, isGenerating]);

  useEffect(() => {
    if (!content) return;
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
  }, [content, lines]);

  const replay = () => setVisibleLines(0);
  const thinking = thinkingLines.slice(0, thinkingLinesVisible);
  const idle = !content && !isGenerating;
  const streaming = Boolean(content) && visibleLines < lines.length;
  const done = content ? !streaming : !isGenerating;

  return (
    <div className="ai-reader" aria-live="polite">
      <div className="ai-reader-bar">
        <span className="ai-reader-orb"><Sparkles size={15} /></span>
        <span>
          <strong>
            {idle
              ? idleTitle
              : isGenerating && !content
                ? "Class Connect is thinking"
                : streaming
                  ? "Class Connect is writing"
                  : "Class Connect finished"}
          </strong>
          <small>
            {idle
              ? idleDescription
              : isGenerating && !content
                ? "Writing the draft as the plan takes shape"
                : done
                  ? "Complete · review before using"
                  : "Reading your guide line by line"}
          </small>
        </span>
        {done && content && (
          <button type="button" className="icon-button" onClick={replay} aria-label="Replay AI response">
            <RotateCcw size={15} />
          </button>
        )}
      </div>
      <pre className="ai-reader-copy">
        {content ? lines.slice(0, visibleLines).join("\n") : thinking.join("\n")}
        {!done && <span className="ai-reader-cursor" aria-hidden="true">▋</span>}
      </pre>
    </div>
  );
}
