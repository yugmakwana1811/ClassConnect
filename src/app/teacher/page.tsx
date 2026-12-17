import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Library,
  Users,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { SafetyNote } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { topicPerformance } from "@/lib/analytics";

async function ActivityLedger({ userId }: { userId: string }) {
  const activities = await db.activityLog.findMany({
    where: { userId },
    select: { id: true, action: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  return (
    <section className="cc-paper-panel cc-activity-panel">
      <div className="cc-panel-heading">
        <div>
          <span className="cc-small-label">A little history</span>
          <h2>Recently around here</h2>
        </div>
        <BookOpen size={21} aria-hidden="true" />
      </div>
      {activities.length ? (
        <ol className="cc-activity-list">
          {activities.map((activity) => (
            <li key={activity.id}>
              <span className="cc-activity-dot" aria-hidden="true" />
              <div>
                <strong>{activity.action}</strong>
                <time className="cc-muted">{formatDateTime(activity.createdAt)}</time>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="cc-muted cc-empty-copy">
          Your classroom activity will find its way here as you get started.
        </p>
      )}
    </section>
  );
}

export default async function TeacherDashboard() {
  const user = await requireUser("TEACHER");
  const teacherId = user.teacherProfile!.id;

  const [classes, students, active, pending, results, announcements, generations] =
    await Promise.all([
      db.classRoom.count({ where: { teacherId } }),
      db.classEnrollment.count({ where: { class: { teacherId } } }),
      db.assignment.count({
        where: {
          class: { teacherId },
          status: "PUBLISHED",
          dueAt: { gte: new Date() },
        },
      }),
      db.submission.count({
        where: {
          assignment: { class: { teacherId } },
          status: "SUBMITTED",
        },
      }),
      db.result.findMany({
        where: {
          submission: { assignment: { class: { teacherId } } },
          published: true,
        },
        select: {
          marks: true,
          submission: {
            select: {
              assignment: {
                select: { maxMarks: true, topic: true, title: true },
              },
            },
          },
        },
      }),
      db.announcement.count({ where: { class: { teacherId } } }),
      db.aIContentGeneration.count({ where: { userId: user.id } }),
    ]);

  const weakestTopic = topicPerformance(
    results.map((result) => ({
      topic: result.submission.assignment.topic,
      title: result.submission.assignment.title,
      marks: Number(result.marks),
      maxMarks: result.submission.assignment.maxMarks,
    })),
  )[0];

  const focusTitle =
    pending > 0
      ? "A few pieces of work are ready for your eyes."
      : weakestTopic
        ? `Give ${weakestTopic.topic} another look.`
        : "There’s a fresh page waiting.";
  const focusCopy =
    pending > 0
      ? `${pending} submitted response${pending === 1 ? "" : "s"} are waiting in your review list. Take them one at a time; you stay in charge of every mark and comment.`
      : weakestTopic
        ? `Published results show an average of ${weakestTopic.average}% across ${weakestTopic.evidenceCount} result${weakestTopic.evidenceCount === 1 ? "" : "s"} for this topic. You can decide whether it needs another explanation or practice.`
        : "Set up a class, prepare a resource, or create the next activity for your students.";
  const focusHref =
    pending > 0
      ? "/teacher/review"
      : weakestTopic
        ? "/teacher/analytics"
        : "/teacher/ai-tools";

  return (
    <div className="page cc-workspace cc-teacher-workspace">
      <header className="cc-page-intro">
        <div>
          <span className="cc-small-label">YOUR TEACHING DESK</span>
          <h1>A good day starts<br /><em>with a clear next step.</em></h1>
          <p>Your classes, your students, and the bits of work asking for attention.</p>
        </div>
        <Link className="cc-create-link" href="/teacher/ai-tools">
          <span className="cc-create-icon"><BookOpen size={20} /></span>
          <span><small>MAKE SOMETHING</small><strong>Prepare a lesson or resource</strong></span>
          <ArrowRight size={18} />
        </Link>
      </header>

      <section className="cc-teacher-focus" aria-labelledby="cc-teacher-focus-title">
        <div className="cc-focus-copy">
          <span className="cc-focus-overline">THE NEXT THING</span>
          <h2 id="cc-teacher-focus-title">{focusTitle}</h2>
          <p>{focusCopy}</p>
          <Link href={focusHref} className="cc-focus-link">
            {pending > 0 ? "Open the review desk" : weakestTopic ? "See class progress" : "Make your first resource"}
            <ArrowRight size={16} />
          </Link>
        </div>
        <div className="cc-focus-count">
          <strong>{pending}</strong>
          <span>waiting<br />for review</span>
          <ClipboardCheck size={27} aria-hidden="true" />
        </div>
      </section>

      <section className="cc-teacher-numbers" aria-label="Classroom at a glance">
        <div><strong>{classes}</strong><span>Classes</span></div>
        <div><strong>{students}</strong><span>Students</span></div>
        <div><strong>{active}</strong><span>Open assignments</span></div>
        <div><strong>{announcements}</strong><span>Announcements</span></div>
        <div><strong>{generations}</strong><span>AI drafts created</span></div>
      </section>

      <div className="cc-dashboard-columns">
        <section className="cc-paper-panel cc-shortcuts">
          <div className="cc-panel-heading">
            <div>
              <span className="cc-small-label">PICK UP WHERE YOU LEFT OFF</span>
              <h2>Quick ways back in</h2>
            </div>
            <CalendarDays size={21} aria-hidden="true" />
          </div>
          <Link href="/teacher/classes">
            <span className="cc-shortcut-icon cc-shortcut-sage"><Users size={19} /></span>
            <span><strong>Your classes</strong><small>Class lists, students and details</small></span>
            <ArrowRight size={17} />
          </Link>
          <Link href="/teacher/assignments">
            <span className="cc-shortcut-icon cc-shortcut-butter"><FileText size={19} /></span>
            <span><strong>Assignments</strong><small>Prepare and share classwork</small></span>
            <ArrowRight size={17} />
          </Link>
          <Link href="/teacher/resources">
            <span className="cc-shortcut-icon cc-shortcut-rose"><Library size={19} /></span>
            <span><strong>Teaching resources</strong><small>Keep useful material close</small></span>
            <ArrowRight size={17} />
          </Link>
          <Link href="/teacher/review">
            <span className="cc-shortcut-icon cc-shortcut-blue"><ClipboardCheck size={19} /></span>
            <span><strong>Review student work</strong><small>Read submissions and prepare feedback</small></span>
            <ArrowRight size={17} />
          </Link>
        </section>

        <Suspense fallback={<section className="cc-paper-panel"><p className="cc-muted">Gathering your recent activity…</p></section>}>
          <ActivityLedger userId={user.id} />
        </Suspense>
      </div>

      <div className="cc-safety-note">
        <SafetyNote />
      </div>
    </div>
  );
}
