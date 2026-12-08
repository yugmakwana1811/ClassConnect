import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  FileText,
  Megaphone,
} from "lucide-react";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Alert, PageHeader } from "@/components/ui";
import { formatDate, relativeDue } from "@/lib/utils";
export default async function StudentClass({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string }>;
}) {
  const [{ id }, { success }, user] = await Promise.all([
    params,
    searchParams,
    requireUser("STUDENT"),
  ]);
  const c = await db.classRoom.findFirst({
    where: {
      id,
      enrollments: { some: { studentId: user.studentProfile!.id } },
    },
    select: {
      id: true,
      name: true,
      subject: true,
      grade: true,
      description: true,
      teacher: { select: { user: { select: { name: true } } } },
      assignments: {
        where: { status: "PUBLISHED" },
        select: { id: true, title: true, type: true, maxMarks: true, dueAt: true },
        orderBy: { dueAt: "asc" },
      },
      resources: {
        select: { id: true, title: true, type: true },
        orderBy: { createdAt: "desc" },
      },
      announcements: {
        select: { id: true, title: true, content: true, publishedAt: true },
        orderBy: { publishedAt: "desc" },
        take: 5,
      },
      quizzes: { where: { published: true }, select: { id: true } },
    },
  });
  if (!c) notFound();
  return (
    <div className="page">
      <Link
        href="/student/classes"
        className="hint"
        style={{
          display: "inline-flex",
          gap: 5,
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        <ArrowLeft size={15} /> My classes
      </Link>
      <PageHeader
        eyebrow={`${c.subject} · Class ${c.grade}`}
        title={c.name}
        description={`${c.teacher.user.name} · ${c.description ?? "Your class learning space"}`}
      />
      <Alert success={success} />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1.2fr) minmax(300px,.8fr)",
          gap: "1rem",
        }}
      >
        <section style={{ display: "grid", gap: "1rem" }}>
          <div className="card card-pad">
            <div className="eyebrow">Assigned work</div>
            <h2
              className="display"
              style={{ fontSize: "1.8rem", margin: ".3rem 0 1rem" }}
            >
              What to work on
            </h2>
            {c.assignments.map((a) => (
              <Link
                href={`/student/assignments/${a.id}`}
                key={a.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: ".85rem 0",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <div>
                  <strong>{a.title}</strong>
                  <div className="hint">
                    {a.type} · {a.maxMarks} marks
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span className="badge badge-coral">
                    {relativeDue(a.dueAt)}
                  </span>
                  <ArrowRight size={16} />
                </div>
              </Link>
            ))}
          </div>
          <div className="card card-pad">
            <div className="eyebrow">Learning library</div>
            <h2
              className="display"
              style={{ fontSize: "1.8rem", margin: ".3rem 0 1rem" }}
            >
              Shared resources
            </h2>
            {c.resources.map((r) => (
              <a
                href={`/api/files/resource/${r.id}`}
                target="_blank"
                rel="noreferrer"
                key={r.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "38px 1fr auto",
                  gap: 8,
                  alignItems: "center",
                  padding: ".8rem 0",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <span
                  style={{
                    width: 36,
                    height: 36,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 9,
                    background: "var(--teal-soft)",
                    color: "var(--teal)",
                  }}
                >
                  <FileText size={17} />
                </span>
                <div>
                  <strong style={{ fontSize: ".84rem" }}>{r.title}</strong>
                  <div className="hint">{r.type}</div>
                </div>
                <Download size={16} />
              </a>
            ))}
          </div>
        </section>
        <aside className="card card-pad">
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <Megaphone size={18} color="var(--coral)" />
            <div className="eyebrow">Class notices</div>
          </div>
          {c.announcements.map((a) => (
            <article
              key={a.id}
              style={{
                padding: "1rem 0",
                borderBottom: "1px solid var(--line)",
              }}
            >
              <strong>{a.title}</strong>
              <p
                className="hint"
                style={{ lineHeight: 1.5, margin: ".35rem 0" }}
              >
                {a.content}
              </p>
              <small className="hint">{formatDate(a.publishedAt)}</small>
            </article>
          ))}
          {c.quizzes.length > 0 && (
            <Link
              href="/student/quizzes"
              className="btn btn-secondary"
              style={{ width: "100%", marginTop: "1rem" }}
            >
              Open class quizzes
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
