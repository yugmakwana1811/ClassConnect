import { Suspense } from "react";
import {
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  Flame,
  Target,
  TrendingUp,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { learningStreak, topicPerformance } from "@/lib/analytics";
import { PageHeader, StatCard } from "@/components/ui";

export default async function StudentAnalytics() {
  const user = await requireUser("STUDENT");
  return (
    <div className="page">
      <PageHeader
        eyebrow="My progress"
        title="Use evidence to revise smarter"
        description="Progress is more than one mark. These patterns come from your own published results, quiz attempts, completion, and learning activity."
      />
      <Suspense fallback={<div className="card card-pad"><p className="hint">Loading your analytics and progress charts…</p></div>}>
        <StudentAnalyticsPanels
          studentId={user.studentProfile!.id}
          userId={user.id}
        />
      </Suspense>
    </div>
  );
}

async function StudentAnalyticsPanels({
  studentId,
  userId,
}: {
  studentId: string;
  userId: string;
}) {
  const [
    assignmentCount,
    submissions,
    submissionStatuses,
    quizAttemptGroups,
    quizQuestionGroups,
    activities,
  ] = await Promise.all([
    db.assignment.count({
      where: {
        status: "PUBLISHED",
        class: { enrollments: { some: { studentId } } },
      },
    }),
    db.submission.findMany({
      where: { studentId },
      select: {
        status: true,
        updatedAt: true,
        result: { select: { marks: true, published: true } },
        assignment: { select: { maxMarks: true, topic: true, title: true } },
      },
      orderBy: { updatedAt: "asc" },
    }),
    db.submission.groupBy({
      by: ["status"],
      where: { studentId },
      _count: { _all: true },
    }),
    db.quizAttempt.groupBy({
      by: ["quizId"],
      where: { studentId },
      _count: { _all: true },
      _sum: { score: true },
    }),
    db.quizQuestion.groupBy({
      by: ["quizId"],
      where: { quiz: { attempts: { some: { studentId } } } },
      _sum: { marks: true },
    }),
    db.activityLog.findMany({
      where: { userId },
      select: { createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 120,
    }),
  ]);
  const submissionCountByStatus = new Map(
    submissionStatuses.map((item) => [item.status, item._count._all] as const),
  );
  const completedCount = [...submissionCountByStatus.entries()]
    .filter(([status]) => status !== "DRAFT")
    .reduce((sum, [, count]) => sum + count, 0);
  const attemptsCount = quizAttemptGroups.reduce(
    (sum, item) => sum + item._count._all,
    0,
  );
  const quizMarksById = new Map(
    quizQuestionGroups.map((item) => [item.quizId, item._sum.marks ?? 0] as const),
  );
  const quizMaximum = quizAttemptGroups.reduce(
    (sum, item) =>
      sum + (quizMarksById.get(item.quizId) ?? 0) * item._count._all,
    0,
  );
  const quizScore = quizAttemptGroups.reduce(
    (sum, item) => sum + Number(item._sum.score ?? 0),
    0,
  );
  const scored = submissions.filter(
    (submission) => submission.result?.published,
  );
  const scores = scored.map((submission) =>
    Math.round(
      (Number(submission.result!.marks) / submission.assignment.maxMarks) * 100,
    ),
  );
  const average = scores.length
    ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
    : 0;
  const quizAccuracy = quizMaximum
    ? Math.round((quizScore / quizMaximum) * 100)
    : 0;
  const topics = topicPerformance(
    scored.map((submission) => ({
      topic: submission.assignment.topic,
      title: submission.assignment.title,
      marks: Number(submission.result!.marks),
      maxMarks: submission.assignment.maxMarks,
    })),
  );
  const weakTopic = topics[0];
  const strongTopic = topics.length > 1 ? topics.at(-1) : undefined;
  const streak = learningStreak(
    activities.map((activity) => activity.createdAt),
  );

  return (
    <>
      <div className="grid-auto">
        <StatCard
          label="Average score"
          value={scores.length ? `${average}%` : "—"}
          detail={
            scores.length
              ? `${scores.length} published result${scores.length === 1 ? "" : "s"}`
              : "No published results"
          }
          icon={TrendingUp}
        />
        <StatCard
          label="Completed assignments"
          value={completedCount}
          icon={CheckCircle2}
        />
        <StatCard
          label="Pending assignments"
          value={Math.max(0, assignmentCount - completedCount)}
          icon={Clock3}
          tone="coral"
        />
        <StatCard
          label="Quiz accuracy"
          value={attemptsCount ? `${quizAccuracy}%` : "—"}
          icon={Target}
          tone="gold"
        />
        <StatCard
          label="Learning streak"
          value={`${streak} day${streak === 1 ? "" : "s"}`}
          icon={Flame}
          tone="coral"
        />
        <StatCard
          label="Practice attempts"
          value={attemptsCount}
          icon={BookOpenCheck}
        />
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr .8fr",
          gap: "1rem",
          marginTop: "1rem",
        }}
      >
        <section className="card card-pad">
          <div className="eyebrow">Progress trend</div>
          <h2
            className="display"
            style={{ fontSize: "1.8rem", margin: ".3rem 0 1rem" }}
          >
            Recent marks
          </h2>
          {scores.length ? (
            <div
              style={{
                display: "flex",
                alignItems: "end",
                gap: "1rem",
                height: 220,
                padding: "1rem 0",
                borderBottom: "1px solid var(--line)",
              }}
            >
              {scores.slice(-8).map((score, index) => (
                <div
                  key={index}
                  style={{
                    flex: 1,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "end",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <strong style={{ fontSize: ".8rem" }}>{score}%</strong>
                  <div
                    style={{
                      width: "100%",
                      maxWidth: 58,
                      height: `${Math.max(score, 8)}%`,
                      background:
                        index === scores.slice(-8).length - 1
                          ? "var(--teal)"
                          : "var(--chart-teal-soft)",
                      borderRadius: "8px 8px 2px 2px",
                    }}
                  />
                  <small className="hint">
                    A{Math.max(1, scores.length - 7) + index}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <p className="hint">
              Your trend will appear after a teacher publishes a result.
            </p>
          )}
          <p className="hint">
            Use this trend with teacher feedback; different assessments can
            measure different skills.
          </p>
        </section>
        <aside className="card card-pad">
          <div className="eyebrow">Topic map</div>
          <h2
            className="display"
            style={{ fontSize: "1.8rem", margin: ".3rem 0 1rem" }}
          >
            What to revisit
          </h2>
          {strongTopic && (
            <div
              style={{
                padding: ".8rem",
                background: "var(--teal-soft)",
                borderRadius: 10,
                marginBottom: 8,
              }}
            >
              <strong>Strong: {strongTopic.topic}</strong>
              <p className="hint">
                {strongTopic.average}% average across{" "}
                {strongTopic.evidenceCount} result
                {strongTopic.evidenceCount === 1 ? "" : "s"}.
              </p>
            </div>
          )}
          {weakTopic ? (
            <div
              style={{
                padding: ".8rem",
                background: "var(--coral-soft)",
                borderRadius: 10,
              }}
            >
              <strong>Focus: {weakTopic.topic}</strong>
              <p className="hint">
                {weakTopic.average}% average across {weakTopic.evidenceCount}{" "}
                result{weakTopic.evidenceCount === 1 ? "" : "s"}.
              </p>
            </div>
          ) : (
            <p className="hint">
              Topic insights will appear once results are published.
            </p>
          )}
          <h3 style={{ fontSize: ".9rem", marginTop: "1.3rem" }}>
            Revision suggestion
          </h3>
          <p className="hint" style={{ lineHeight: 1.6 }}>
            {weakTopic
              ? `Retry one ${weakTopic.topic} example today, correct it tomorrow, and complete a mixed question after three days.`
              : "Complete assigned work and use teacher feedback to build your first revision cycle."}
          </p>
        </aside>
      </div>

    </>
  );
}
