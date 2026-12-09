import { Bot, Brain, PencilLine, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  generateContentAction,
  saveGeneratedContentAction,
} from "@/app/actions";
import { Alert, PageHeader, SafetyNote } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { GradeSubjectFields } from "@/components/education-selects";
import { normalizeCbseGrade } from "@/lib/education";
import { AIResponseReader } from "@/components/ai-response-reader";
import {
  aiProviderFallbackMessage,
  aiProviderLabel,
  isOfflineAIProvider,
} from "@/lib/ai-routing";

export const maxDuration = 240;
export default async function AIHelp({
  searchParams,
}: {
  searchParams: Promise<{
    generation?: string;
    topic?: string;
    error?: string;
    success?: string;
  }>;
}) {
  const [{ generation, topic, error, success }, user] = await Promise.all([
    searchParams,
    requireUser("STUDENT"),
  ]);
  const output = generation
    ? await db.aIContentGeneration.findFirst({
        where: { id: generation, userId: user.id },
      })
    : null;
  return (
    <div className="page">
      <PageHeader
        eyebrow="AI learning support"
        title="Get complete learning support"
        description="Get full chapter notes, detailed revision plans, worked examples, practice questions and answer keys. The assistant creates the material itself, not just a list of tasks."
      />
      <Alert error={error} success={success} />
      <SafetyNote student />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(300px,.75fr) minmax(0,1.25fr)",
          gap: "1rem",
          marginTop: "1rem",
          alignItems: "start",
        }}
      >
        <aside className="card card-pad">
          <div className="eyebrow">Study assistant</div>
          <h2
            className="display"
            style={{ fontSize: "1.7rem", margin: ".3rem 0 1rem" }}
          >
            What would help?
          </h2>
          <form
            action={generateContentAction}
            style={{ display: "grid", gap: ".8rem" }}
          >
            <label>
              <span className="label">Support type</span>
              <select className="field" name="type">
                <option value="REVISION_HELP">Complete revision pack</option>
                <option value="DOUBT_HELP">Help with a doubt</option>
                <option value="EXPLANATION">Explain a concept</option>
              </select>
            </label>
            <GradeSubjectFields
              defaultGrade={normalizeCbseGrade(user.studentProfile?.grade)}
            />
            <label>
              <span className="label">Topic or question</span>
              <input
                className="field"
                name="topic"
                required
                minLength={3}
                defaultValue={topic ?? ""}
                placeholder="e.g. Government Budget and Its Components"
              />
            </label>
            <label>
              <span className="label">
                What should the reply include? <span className="hint">(optional)</span>
              </span>
              <textarea
                className="field"
                name="details"
                maxLength={1000}
                placeholder="e.g. Full chapter notes, a 3-session timetable, 10 CBSE-style questions with answers, and worked examples."
              />
            </label>
            <SubmitButton pendingText="Generating your study material…" generationPreview>
              <Sparkles size={16} /> Generate complete support
            </SubmitButton>
            <p className="hint" style={{ margin: 0 }}>
              Class Connect selects a subject-matched model and shows which model
              created the suggestion.
            </p>
          </form>
          <div
            style={{
              marginTop: "1rem",
              padding: ".8rem",
              background: "var(--surface-subtle)",
              borderRadius: 10,
            }}
          >
            <strong style={{ fontSize: ".8rem" }}>Good learning prompts</strong>
            <ul
              className="hint"
              style={{ paddingLeft: "1rem", lineHeight: 1.7 }}
            >
              <li>Explain this with a simpler example.</li>
              <li>Give me one hint for the next step.</li>
              <li>Plan 20 minutes of revision.</li>
            </ul>
          </div>
        </aside>
        <section className="card card-pad" style={{ minHeight: 500 }}>
          {output ? (
            <>
              <span className="badge badge-coral">
                <Bot size={13} /> {isOfflineAIProvider(output.provider) ? "Offline template" : "Live AI response"}
              </span>
              <span className="hint" style={{ marginLeft: ".55rem" }}>
                {aiProviderLabel(output.provider)}
              </span>
              {isOfflineAIProvider(output.provider) && (
                <p className="hint" role="status">
                  {aiProviderFallbackMessage(output.provider)}
                </p>
              )}
              <h2
                className="display"
                style={{ fontSize: "1.9rem", margin: ".7rem 0" }}
              >
                Your learning guide
              </h2>
              <div
                role="status"
                aria-live="polite"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: ".65rem",
                  padding: ".65rem .8rem",
                  marginBottom: ".8rem",
                  border: "1px solid rgba(115,87,216,.16)",
                  borderRadius: 14,
                  background: "linear-gradient(135deg, var(--violet-soft), var(--pink-soft))",
                }}
              >
                <span className="ai-reader-orb" aria-hidden="true">
                  <Sparkles size={15} />
                </span>
                <span style={{ display: "grid", gap: ".05rem", flex: 1 }}>
                  <strong style={{ fontSize: ".8rem" }}>Reasoning path</strong>
                  <span className="hint" style={{ fontSize: ".72rem" }}>
                    Understand · organize · explain · check
                  </span>
                </span>
                <span className="ai-reader-cursor" aria-hidden="true">▋</span>
              </div>
              <AIResponseReader key={output.id} content={output.output} />
              <form action={saveGeneratedContentAction}>
                <input type="hidden" name="id" value={output.id} />
                <label>
                  <span className="label">Editable content</span>
                  <textarea
                    className="field"
                    name="output"
                    defaultValue={output.output}
                    required
                    style={{ minHeight: 480, lineHeight: 1.65 }}
                  />
                </label>
                <input type="hidden" name="approved" value="off" />
                <SubmitButton pendingText="Saving notes…">
                  <PencilLine size={16} /> Save my edits
                </SubmitButton>
              </form>
            </>
          ) : (
            <>
              <AIResponseReader
                content=""
                idleTitle="Your complete revision pack appears here"
                idleDescription="Start generating to see the draft plan and writing artifacts appear live."
              />
              <div
              style={{
                height: 450,
                display: "grid",
                placeItems: "center",
                textAlign: "center",
              }}
            >
              <div style={{ maxWidth: 420 }}>
                <Brain
                  size={48}
                  color="var(--teal)"
                  style={{ margin: "auto" }}
                />
                <h2
                  className="display"
                  style={{ fontSize: "2rem", margin: "1rem 0 .5rem" }}
                >
                  Your complete revision pack appears here
                </h2>
                <p className="hint" style={{ lineHeight: 1.6 }}>
                  Tell the assistant where you are stuck. It will offer a
                  scaffold, explanation, or practice route—not a final assessed
                  answer.
                </p>
              </div>
            </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
