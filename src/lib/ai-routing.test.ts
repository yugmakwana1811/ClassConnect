import { describe, expect, it } from "vitest";
import { AI_MODELS, aiProviderLabel, getAIModelCandidates, selectAIModel } from "./ai-routing";

describe("subject-aware AI routing", () => {
  it.each([
    ["Mathematics", "Quadratic equations", AI_MODELS.reasoning.id],
    ["Physics", "Electricity", AI_MODELS.reasoning.id],
    ["Computer Science", "Python loops", AI_MODELS.reasoning.id],
    ["Accountancy", "Goodwill valuation", AI_MODELS.balanced.id],
    ["Economics", "Government Budget", AI_MODELS.balanced.id],
    ["Business Studies", "Marketing mix", AI_MODELS.balanced.id],
    ["English", "Poetry analysis", AI_MODELS.language.id],
    ["History", "Nationalism in India", AI_MODELS.language.id],
    ["Data Science", "Data visualisation", AI_MODELS.reasoning.id],
  ])("routes %s to a current approved model", (subject, topic, expected) => {
    expect(selectAIModel({ subject, topic, type: "EXPLANATION" }).id).toBe(expected);
  });

  it("routes announcements to the language model", () => {
    expect(selectAIModel({ subject: "Mathematics", topic: "Homework", type: "ANNOUNCEMENT" }).id).toBe(AI_MODELS.language.id);
  });

  it("keeps the dynamic free-model router as a final candidate", () => {
    const list = getAIModelCandidates({ subject: "Economics", topic: "Government Budget", type: "REVISION_HELP" });
    expect(list.map((item) => item.id)).toEqual([
      AI_MODELS.balanced.id,
      AI_MODELS.reasoning.id,
      "openrouter/free",
    ]);
  });

  it("labels offline fallback distinctly", () => {
    expect(aiProviderLabel("deterministic-fallback")).toContain("not a live AI reply");
  });
});
