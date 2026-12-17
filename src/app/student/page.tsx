import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Flame,
  Megaphone,
  NotebookPen,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { learningStreak, topicPerformance } from "@/lib/analytics";
import { formatDate, relativeDue } from "@/lib/utils";

async function StudentAnnouncements({ studentId }: { studentId: string }) {
  const announcements = await db.announcement.findMany({
    where: { class: { enrollments: { some: { studentId } } } },
    select: {
      id: true,
      title: true,
      class: { select: { name: true } },
    },
    orderBy: { publishedAt: "desc" },
    take: 4,
  });

  return (
    <section className="cc-paper-panel cc-announcements">
      <div className="cc-panel-heading">
        <div>
          <span className="cc-small-label">FROM YOUR TEACHERS</span>
          <h2>Notice board</h2>
        </div>
        <Megaphone size={21} aria-hidden="true" />
      </div>
      {announcements.length ? (
        <ul>
          {announcements.slice(0, 3).map((announcement) => (
            <li key={announcement.id}>
              <strong>{announcement.title}</strong>
              <span>{announcement.class.name}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="cc-muted cc-empty-copy">No new notes from your classes just yet.</p>
      )}
    </section>
  );
}

export default async function StudentDashboard() {
  const user = await requireUser("STUDENT");
  const studentId = user.studentProfile!.id;

  const [enrollmentCount, assignments, submissions, activities] =
    await Promise.all([
      db.classEnrollment.count({ where: { studentId } }),
      db.assignment.findMany({
        where: {
          status: "PUBLISHED",
          class: { enrollments: { some: { studentId } } },
        },
        select: {
          id: true,
          title: true,
          type: true,
          maxMarks: true,
          dueAt: true,
          class: { select: { name: true } },
        },
        orderBy: { dueAt: "asc" },
      }),
      db.submission.findMany({
        where: { studentId },
        select: {
          assignmentId: true,
          status: true,
          updatedAt: true,
          result: { select: { marks: true, published: true } },
          assignment: {
            select: { title: true, maxMarks: true, topic: true },
          },
        },
        orderBy: { updatedAt: "desc" },
      }),
      db.activityLog.findMany({
        where: { userId: user.id },
        select: { createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 120,
      }),
    ]);

  const completedIds = new Set(
    submissions
      .filter((submission) => submission.status !== "DRAFT")
      .map((submission) => submission.assignmentId),
  );
  const pending = assignments.filter(
    (assignment) => !completedIds.has(assignment.id),
  );
  const completed = submissions.filter(
    (submission) => submission.status !== "DRAFT",
  );
  const results = submissions.filter(
    (submission) => submission.result?.published,
  );
  const recent = results[0];
  const average = results.length
    ? Math.round(
        results.reduce(
          (sum, submission) =>
            sum +
            (Number(submission.result!.marks) /
              submission.assignment.maxMarks) *
              100,
          0,
        ) / results.length,
      )
    : 0;
  const weakTopic = topicPerformance(
    results.map((submission) => ({
      topic: submission.assignment.topic,
      title: submission.assignment.title,
      marks: Number(submission.result!.marks),
      maxMarks: submission.assignment.maxMarks,
    })),
  )[0];
  const streak = learningStreak(
    activities.map((activity) => activity.createdAt),
  );

  return (
    <div className="page cc-workspace cc-student-workspace">
      <header className="cc-page-intro cc-student-intro">
        <div>
          <span className="cc-small-label">YOUR LEARNING DESK</span>
          <h1>Little steps add up<br /><em>to big things.</em></h1>
          <p>Here’s what’s coming up, what you’ve finished, and where to go next.</p>
        </div>
        <Link className="cc-create-link" href="/student/ai-help">
          <span className="cc-create-icon"><NotebookPen size={20} /></span>
          <span><small>NEED A HAND?</small><strong>Ask for a study explanation</strong></span>
          <ArrowRight size={18} />
        </Link>
      </header>

      <section className="cc-student-focus" aria-labelledby="cc-student-focus-title">
        <div className="cc-student-focus-copy">
          <span className="cc-focus-overline">UP NEXT</span>
          <h2 id="cc-student-focus-title">
            {pending.length > 0
              ? pending[0].title
              : "Your to-do list is clear."}
          </h2>
          <p>
            {pending.length > 0
              ? `${pending[0].class.name} · ${pending[0].maxMarks} marks · ${relativeDue(pending[0].dueAt)}`
              : "A good moment to revisit a tricky topic, read your feedback, or take a proper break."}
          </p>
          <Link
            href={pending.length > 0 ? `/student/assignments/${pending[0].id}` : "/student/assignments"}
            className="cc-focus-link"
          >
            {pending.length > 0 ? "Open this assignment" : "Look through your classwork"}
            <ArrowRight size={16} />
          </Link>
        </div>
        <div className="cc-student-focus-count">
          <strong>{pending.length}</strong>
          <span>{pending.length === 1 ? "assignment" : "assignments"}<br />to work on</span>
          <BookOpen size={27} aria-hidden="true" />
        </div>
      </section>

      <section className="cc-student-progress" aria-label="Your learning progress">
        <div><span>Classes</span><strong>{enrollmentCount}</strong></div>
        <div><span>Work submitted</span><strong>{completed.length}</strong></div>
        <div><span>Published results</span><strong>{results.length}</strong></div>
        <div><span>Recent average</span><strong>{results.length ? `${average}%` : "—"}</strong></div>
        <div><span>Learning streak</span><strong><Flame size={17} /> {streak} {streak === 1 ? "day" : "days"}</strong></div>
      </section>

      <div className="cc-dashboard-columns cc-student-columns">
        <section className="cc-paper-panel cc-assignment-panel">
          <div className="cc-panel-heading">
            <div>
              <span className="cc-small-label">COMING UP</span>
              <h2>Your classwork list</h2>
            </div>
            <Clock3 size={21} aria-hidden="true" />
          </div>
          {pending.length ? (
            <ol className="cc-assignment-list">
              {pending.slice(0, 5).map((assignment, index) => (
                <li key={assignment.id}>
                  <span className="cc-assignment-index">0{index + 1}</span>
                  <Link href={`/student/assignments/${assignment.id}`}>
                    <strong>{assignment.title}</strong>
                    <small>{assignment.class.name} · {assignment.maxMarks} marks</small>
                  </Link>
                  <span className="cc-due-date">
                    <strong>{relativeDue(assignment.dueAt)}</strong>
                    <small>{formatDate(assignment.dueAt)}</small>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <div className="cc-all-done">
              <CheckCircle2 size={24} />
              <div>
                <strong>Nothing waiting on you.</strong>
                <p>Take a breath. When new work is shared, it will show up here.</p>
              </div>
            </div>
          )}
          <Link className="cc-list-more" href="/student/assignments">
            See all your assignments <ArrowRight size={16} />
          </Link>
        </section>

        <aside className="cc-student-side">
          <section className="cc-study-note">
            <div className="cc-small-label">A NOTE FOR YOUR NEXT STUDY SESSION</div>
            <h2>{weakTopic ? `Spend a little time on ${weakTopic.topic}.` : "Build your learning trail."}</h2>
            <p>
              {weakTopic
                ? `Published results currently average ${weakTopic.average}% for this topic. Try one question without notes, then compare your method with the feedback.`
                : "Finish an assignment or quiz first. Your published results will help you spot topics worth revisiting."}
            </p>
            <Link href="/student/ai-help">Get help with a topic <ArrowRight size={15} /></Link>
          </section>
          <Suspense fallback={<section className="cc-paper-panel"><p className="cc-muted">Checking the notice board…</p></section>}>
            <StudentAnnouncements studentId={studentId} />
          </Suspense>
          {recent ? (
            <section className="cc-latest-result">
              <span className="cc-small-label">LATEST PUBLISHED RESULT</span>
              <strong>{Number(recent.result!.marks)}<small> / {recent.assignment.maxMarks}</small></strong>
              <span>{recent.assignment.title}</span>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
