import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Logo } from "@/components/logo";

const classroomMoments = [
  {
    number: "01",
    title: "Start with a lesson idea",
    copy: "Shape a lesson, explanation, set of questions, or revision sheet. Edit the draft until it sounds like you.",
    image: "/marketing/teacher-planning.jpg",
    alt: "Teacher planning a lesson with a notebook and tablet",
    tone: "sage",
  },
  {
    number: "02",
    title: "Keep classwork together",
    copy: "Share assignments and quizzes, collect handwritten pages, and keep each submission in its proper place.",
    image: "/marketing/answer-upload.jpg",
    alt: "Handwritten student answer pages arranged for review",
    tone: "butter",
  },
  {
    number: "03",
    title: "Give feedback that helps",
    copy: "Read work page by page, adjust marks and comments, and publish results when they are ready.",
    image: "/marketing/classroom-teaching.jpg",
    alt: "Teacher discussing work with students in a classroom",
    tone: "rose",
  },
  {
    number: "04",
    title: "Notice what comes next",
    copy: "Use class progress and topic patterns to decide what deserves another explanation or a little more practice.",
    image: "/marketing/learning-analytics.jpg",
    alt: "Teacher reviewing learning progress on a laptop",
    tone: "blue",
  },
];

const questions = [
  {
    question: "Who is Class Connect for?",
    answer:
      "Class Connect has separate teacher and student workspaces for Classes 6–12. Each role sees the tools and classroom information relevant to them.",
  },
  {
    question: "Can students submit handwritten work?",
    answer:
      "Yes. Students can upload multiple answer-page images, preview and reorder them, remove a page, and track the submission.",
  },
  {
    question: "Does AI publish marks or feedback automatically?",
    answer:
      "No. AI-created material is an editable suggestion. Teachers review the work, choose marks, edit feedback, and decide when to publish.",
  },
  {
    question: "Can I change AI-generated material?",
    answer:
      "Yes. Lesson plans, notes, questions, quizzes, revision material, feedback, and announcements remain editable before they are used.",
  },
  {
    question: "How is classroom information protected?",
    answer:
      "Teacher and student areas are protected separately. The application validates requests on the server, uses secure sessions, and serves private files through authenticated routes.",
  },
];

export default function Home() {
  return (
    <main className="cc-home" id="main-content">
      <header className="cc-home-nav">
        <Logo />
        <nav aria-label="Main navigation" className="cc-home-nav-links">
          <a href="#day">How it works</a>
          <a href="#people">For teachers & students</a>
          <a href="#care">A note on AI</a>
          <a href="#questions">Questions</a>
        </nav>
        <div className="cc-home-nav-actions">
          <Link className="cc-signin" href="/login">Sign in</Link>
          <Link className="cc-nav-cta" href="/register">
            Come on in <ArrowUpRight size={16} />
          </Link>
        </div>
      </header>

      <section className="cc-home-hero" aria-labelledby="cc-home-title">
        <div className="cc-home-hero-copy">
          <div className="cc-kicker"><span /> A classroom companion for Classes 6–12</div>
          <h1 id="cc-home-title">
            More room for the <em>good part</em> of teaching.
          </h1>
          <p className="cc-home-lede">
            The lesson, the questions, the answer sheets, the little follow-ups.
            Class Connect keeps the everyday classroom work together, so
            teachers and students can spend more time on learning.
          </p>
          <div className="cc-home-actions">
            <Link className="cc-button cc-button-green" href="/register">
              Find your workspace <ArrowRight size={17} />
            </Link>
            <a className="cc-text-link" href="#day">Take a look around</a>
          </div>
          <div className="cc-home-note">
            <BookOpen size={17} />
            <span>Made for real school days, not another row of spreadsheets.</span>
          </div>
        </div>

        <div className="cc-home-hero-art">
          <figure className="cc-hero-photo">
            <Image
              src="/marketing/classroom-teaching.jpg"
              alt="Teacher leading a discussion with students"
              fill
              priority
              sizes="(max-width: 850px) 100vw, 52vw"
            />
            <figcaption>
              <span>THE CLASSROOM</span>
              <strong>Where the good work happens.</strong>
            </figcaption>
          </figure>
          <div className="cc-day-card" aria-label="A typical classroom rhythm">
            <div className="cc-day-card-heading">
              <span>THE DAY, IN GOOD ORDER</span>
              <CalendarDays size={17} />
            </div>
            <ol>
              <li><span>01</span><span>Plan the lesson</span><CheckCircle2 size={15} /></li>
              <li><span>02</span><span>Share the work</span><CheckCircle2 size={15} /></li>
              <li><span>03</span><span>Review together</span><CheckCircle2 size={15} /></li>
              <li><span>04</span><span>Choose the next step</span><ArrowRight size={15} /></li>
            </ol>
          </div>
          <span className="cc-art-caption">A little less chasing. A little more teaching.</span>
        </div>
      </section>

      <section className="cc-home-intro" id="day">
        <div className="cc-section-label">A school day has its own rhythm</div>
        <div className="cc-intro-grid">
          <h2>All the little jobs<br />belong in one place.</h2>
          <p>
            Good teaching is made up of dozens of small moments. Preparing a
            clear explanation. Remembering who needs feedback. Finding the
            right page. Class Connect helps those moments fit together.
          </p>
        </div>
      </section>

      <section className="cc-moments" aria-label="Four classroom moments">
        {classroomMoments.map((moment) => (
          <article className={`cc-moment cc-moment-${moment.tone}`} key={moment.number}>
            <div className="cc-moment-image">
              <Image
                src={moment.image}
                alt={moment.alt}
                fill
                sizes="(max-width: 700px) 100vw, 25vw"
              />
              <span className="cc-moment-number">{moment.number}</span>
            </div>
            <div className="cc-moment-copy">
              <h3>{moment.title}</h3>
              <p>{moment.copy}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="cc-people" id="people">
        <div className="cc-people-heading">
          <div className="cc-section-label">Two sides of the same classroom</div>
          <h2>One shared space.<br /><em>Two different days.</em></h2>
        </div>
        <div className="cc-people-grid">
          <article className="cc-person cc-person-teacher">
            <div className="cc-person-icon"><Users size={22} /></div>
            <p className="cc-person-overline">FOR TEACHERS</p>
            <h3>Keep the class moving.</h3>
            <p>
              Prepare resources, organise classes, share assignments, review
              student work, and follow progress without losing the thread.
            </p>
            <Link href="/register" className="cc-person-link">
              Set up a teacher space <ArrowUpRight size={17} />
            </Link>
            <span className="cc-person-doodle cc-doodle-teacher" aria-hidden="true">✳</span>
          </article>
          <article className="cc-person cc-person-student">
            <div className="cc-person-icon"><FileText size={22} /></div>
            <p className="cc-person-overline">FOR STUDENTS</p>
            <h3>Know what to do next.</h3>
            <p>
              Find classwork, submit answer pages, attempt quizzes, read
              published feedback, and get help when a topic needs another go.
            </p>
            <Link href="/register" className="cc-person-link">
              Set up a student space <ArrowUpRight size={17} />
            </Link>
            <span className="cc-person-doodle cc-doodle-student" aria-hidden="true">✳</span>
          </article>
        </div>
      </section>

      <section className="cc-care" id="care">
        <div className="cc-care-mark"><ShieldCheck size={25} /></div>
        <div className="cc-care-copy">
          <div className="cc-section-label">A thoughtful use of technology</div>
          <h2>Helpful is good.<br /><em>Human still matters.</em></h2>
          <p>
            AI can offer a first draft, suggest a question, or help explain a
            difficult idea. It does not know every student, and it should not
            make the final call. Teachers stay in charge of marks, feedback,
            and what gets shared.
          </p>
        </div>
        <div className="cc-care-points">
          <div><CheckCircle2 size={18} /><span>Suggestions stay editable</span></div>
          <div><CheckCircle2 size={18} /><span>Teachers approve before publishing</span></div>
          <div><CheckCircle2 size={18} /><span>Student work remains their own</span></div>
          <Link href="/about">Read how Class Connect handles AI <ArrowUpRight size={15} /></Link>
        </div>
      </section>

      <section className="cc-questions" id="questions">
        <div>
          <div className="cc-section-label">Before you step inside</div>
          <h2>A few things<br />worth knowing.</h2>
          <p>Clear answers about the people, the work, and the technology.</p>
        </div>
        <div className="cc-question-list">
          {questions.map((item) => (
            <details key={item.question}>
              <summary>{item.question}<span>+</span></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cc-home-finale">
        <div className="cc-finale-scribble" aria-hidden="true">Let’s begin</div>
        <div className="cc-section-label">Your classroom has a place here</div>
        <h2>Ready when<br /><em>you are.</em></h2>
        <p>Come in as a teacher or student. Your workspace is waiting.</p>
        <Link className="cc-button cc-button-light" href="/register">
          Find your workspace <ArrowRight size={17} />
        </Link>
      </section>

      <footer className="cc-home-footer">
        <Logo />
        <span>Made for the everyday work of teaching and learning.</span>
        <Link href="/about">Product information & AI safety</Link>
        <small>© 2026 Class Connect</small>
      </footer>
    </main>
  );
}
