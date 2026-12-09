import { Suspense } from "react";
import {
  Bot,
  Check,
  FileQuestion,
  Lightbulb,
  Megaphone,
  NotebookPen,
  PencilLine,
  Presentation,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  generateContentAction,
  saveGeneratedContentAction,
} from "@/app/actions";
import { Alert, PageHeader, SafetyNote } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { AIResponseReader } from "@/components/ai-response-reader";
import { GradeSubjectFields } from "@/components/education-selects";
import { AIResponseReader } from "@/components/ai-response-reader";
import {
  aiProviderFallbackMessage,
  aiProviderLabel,
  isOfflineAIProvider,
} from "@/lib/ai-routing";

export const maxDuration = 240;

const tools = [
  {
    type: "LESSON_PLAN",
    label: "Lesson plan",
    icon: Presentation,
    copy: "Outcomes, timed teaching sequence, examples and checks",
  },
  {
    type: "EXPLANATION",
    label: "Explanation",
    icon: Lightbulb,
    copy: "Complete, age-appropriate concept teaching",
  },
  {
    type: "NOTES",
    label: "Notes",
    icon: NotebookPen,
    copy: "Detailed notes, examples and recall questions",
  },
  {
    type: "QUESTIONS",
    label: "Questions",
    icon: FileQuestion,
    copy: "CBSE-style questions with complete answer keys",
  },
  {
    type: "QUIZ",
    label: "Quiz",
    icon: Check,
    copy: "Quick checks with explanations",
  },
  {
    type: "REVISION_SHEET",
    label: "Revision sheet",
    icon: ScrollText,
    copy: "Key concepts, worked examples and practice",
  },
  {
    type: "ANNOUNCEMENT",
    label: "Announcement",
    icon: Megaphone,
    copy: "Warm, concise class communication",
  },
];
async function RecentGenerations({ userId }: { userId: string }) {
  const recent = await db.aIContentGeneration.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, type: true, approved: true },
  });
  return (
    <div className="card card-pad" style={{ marginTop: "1rem" }}>
      <div className="eyebrow">Recent generations</div>
      {recent.length ? (
        recent.map((generation) => (
          <a
            href={`/teacher/ai-tools?generation=${generation.id}`}
            key={generation.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: ".7rem 0",
              borderBottom: "1px solid var(--line)",
            }}
          >
            <span style={{ fontWeight: 750, fontSize: ".84rem" }}>
              {generation.type.replaceAll("_", " ").toLowerCase()}
            </span>
            <span className={`badge ${generation.approved ? "badge-teal" : ""}`}>
              {generation.approved ? "reviewed" : "draft"}
            </span>
          </a>
        ))
      ) : (
        <p className="hint">No drafts yet.</p>
      )}
    </div>
  );
}

export default async function AITools({
  searchParams,
}: {
  searchParams: Promise<{
    generation?: string;
    error?: string;
    success?: string;
  }>;
}) {
  const [{ generation, error, success }, user] = await Promise.all([
    searchParams,
    requireUser("TEACHER"),
  ]);
  const output = generation
    ? await db.aIContentGeneration.findFirst({
        where: { id: generation, userId: user.id },
        select: { id: true, output: true, provider: true, approved: true },
      })
    : null;
  return (
    <div className="page">
      <PageHeader
        eyebrow="AI teaching studio"
        title="Generate complete classroom resources"
        description="Create a fully developed teaching resource with explanations, examples, practice questions and answer keys. Refine it before approving for your class."
      />
      <Alert error={error} success={success} />
      <SafetyNote />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(310px,.75fr) minmax(0,1.25fr)",
          gap: "1rem",
          marginTop: "1rem",
          alignItems: "start",
        }}
      >
        <aside className="card card-pad">
          <div className="eyebrow">Generate</div>
          <h2
            className="display"
            style={{ fontSize: "1.8rem", margin: ".3rem 0 1rem" }}
          >
            Choose your teaching tool
          </h2>
          <form
            action={generateContentAction}
            style={{ display: "grid", gap: ".9rem" }}
          >
            <label>
              <span className="label">Tool</span>
              <select className="field" name="type" defaultValue="LESSON_PLAN">
                {tools.map((t) => (
                  <option value={t.type} key={t.type}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="label">Topic</span>
              <input
                className="field"
                name="topic"
                required
                minLength={3}
                placeholder="e.g. Valuation of goodwill"
              />
            </label>
            <GradeSubjectFields
              defaultGrade="12"
              defaultSubject={user.teacherProfile?.subject ?? ""}
            />
            <label>
              <span className="label">
                Additional instructions <span className="hint">(optional)</span>
              </span>
              <textarea
                className="field"
                name="details"
                maxLength={1000}
                placeholder="e.g. Full explanations, worked examples, 10 practice questions and a complete answer key."
              />
            </label>
            <SubmitButton pendingText="Creating your resource…" generationPreview>
              <Sparkles size={16} /> Generate complete draft
            </SubmitButton>
            <p className="hint" style={{ margin: 0 }}>
              Class Connect securely selects a subject-matched model. The model used
              is shown with every draft.
            </p>
          </form>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: ".5rem",
              marginTop: "1.2rem",
            }}
          >
            {tools.slice(0, 6).map(({ label, icon: Icon, copy }) => (
              <div
                key={label}
                style={{
                  padding: ".7rem",
                  border: "1px solid var(--line)",
                  borderRadius: 9,
                }}
              >
                <Icon size={16} color="var(--teal)" />
                <strong
                  style={{
                    display: "block",
                    fontSize: ".72rem",
                    margin: ".3rem 0",
                  }}
                >
                  {label}
                </strong>
                <small className="hint">{copy}</small>
              </div>
            ))}
          </div>
        </aside>
        <section>
          {output ? (
            <div className="card card-pad">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: ".6rem",
                  alignItems: "center",
                }}
              >
                <div>
                  <span className="badge badge-coral">
                    <Bot size={13} /> {isOfflineAIProvider(output.provider) ? "Offline template" : "Live AI response"}
                  </span>
                  <h2
                    className="display"
                    style={{ fontSize: "1.9rem", margin: ".6rem 0 .3rem" }}
                  >
                    Review and refine
                  </h2>
                </div>
                <span className="hint">
                  {aiProviderLabel(output.provider)}
                </span>
              </div>
              {isOfflineAIProvider(output.provider) && (
                <p className="hint" role="status">
                  {aiProviderFallbackMessage(output.provider)}
                </p>
              )}
              <div
                role="status"
                aria-live="polite"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: ".65rem",
                  padding: ".65rem .8rem",
                  margin: ".8rem 0",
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
                    style={{ minHeight: 520, lineHeight: 1.6 }}
                  />
                </label>
                <label
                  style={{
                    display: "flex",
                    gap: ".6rem",
                    alignItems: "flex-start",
                    margin: "1rem 0",
                  }}
                >
                  <input
                    type="checkbox"
                    name="approved"
                    defaultChecked={output.approved}
                  />
                  <span>
                    <strong style={{ display: "block", fontSize: ".84rem" }}>
                      I reviewed this suggestion
                    </strong>
                    <span className="hint">
                      Approval records your review; publishing or assigning
                      remains a separate teacher action.
                    </span>
                  </span>
                </label>
                <SubmitButton>
                  <PencilLine size={16} /> Save my edits
                </SubmitButton>
              </form>
            </div>
          ) : (
            <div
              className="card card-pad"
              style={{
                minHeight: 520,
                display: "grid",
                placeItems: "center",
                textAlign: "center",
              }}
            >
              <AIResponseReader
                content=""
                idleTitle="Your complete draft will appear here"
                idleDescription="Start generating to see the draft plan and writing artifacts appear live."
              />
              <div style={{ maxWidth: 430 }}>
                <span
                  style={{
                    width: 58,
                    height: 58,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 16,
                    background: "var(--teal-soft)",
                    color: "var(--teal)",
                    margin: "auto",
                  }}
                >
                  <Sparkles />
                </span>
                <h2
                  className="display"
                  style={{ fontSize: "2rem", margin: "1rem 0 .5rem" }}
                >
                  Your complete draft will appear here
                </h2>
                <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>
                  Choose a tool and add enough classroom context for a useful
                  starting point. Nothing is published automatically.
                </p>
              </div>
            </div>
          )}
          <Suspense fallback={<div className="card card-pad" style={{ marginTop: "1rem" }}><p className="hint">Loading recent generations…</p></div>}>
            <RecentGenerations userId={user.id} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
