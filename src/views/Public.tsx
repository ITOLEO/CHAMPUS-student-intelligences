import { WorkflowGuide } from "../components/WorkflowGuide";
import { downwardReveal } from "../components/downwardReveal";
import { featureGroups, featurePath } from "../components/features";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  GraduationCap,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { Card, CatalogState, Empty, PageSurface } from "../components/Layout";
import { useStore } from "../data/store";
import { emptyProfile } from "../data/model";
import { isClosed, recommended } from "../recommendation/recommendationEngine";

const heroPhrases = [
  "path",
  "pace",
  "skills",
  "future",
];

function CategoryFilters({
  value,
  onChange,
  values,
}: {
  value: string;
  onChange: (v: string) => void;
  values: string[];
}) {
  return (
    <div className="pills" aria-label="Filter opportunities">
      {["All", ...values].map((v) => (
        <button
          key={v}
          aria-pressed={value === v}
          className={value === v ? "pill selected" : "pill"}
          onClick={() => onChange(v)}
        >
          {v === "All"
            ? "All opportunities"
            : v === "Campus program"
              ? "Campus programs"
              : v === "Mentoring"
                ? v
                : v + "s"}
        </button>
      ))}
    </div>
  );
}
// The guide uses the same instructions as each feature's public detail page.
const features = featureGroups.flatMap((group) => group.features);
const guideFeatures = [
  "industry-needs",
  "course-practice",
  "learning-plan",
  "student-advisor",
  "campus-guidance",
].map((id) => features.find((feature) => feature.id === id)!);

function WorkspaceChapter({
  group,
  number,
}: {
  group: (typeof featureGroups)[number];
  number: number;
}) {
  const [primary, ...related] = group.features;
  const Icon = primary.icon;
  const chapter = useRef<HTMLElement>(null);
  const [count, setCount] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [imageDrawn, setImageDrawn] = useState(false);
  const length = primary.title.length + primary.description.length;
  useEffect(() => {
    if (!chapter.current || !window.IntersectionObserver || !window.matchMedia)
      return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    let frame = 0;
    const observer = downwardReveal(
      () => {
        setCount(0);
        setPlaying(true);
        setImageDrawn(true);
        const start = performance.now();
        const tick = (now: number) => {
          const duration = length * 11 + 500;
          const next = Math.floor(((now - start) / duration) * length);
          setCount(next >= length ? null : next);
          if (next < length) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      () => {
        cancelAnimationFrame(frame);
        setCount(null);
        setPlaying(false);
      },
    );
    observer.observe(chapter.current);
    const stop = () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      setCount(null);
      setPlaying(false);
    };
    motion.addEventListener("change", stop);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", stop);
    };
  }, [length]);
  function typed(text: string, offset: number) {
    if (count === null) return text;
    return (
      <span className="chapter-type">
        <span>{text}</span>
        <span aria-hidden="true">
          {text.slice(0, Math.max(0, count - offset))}
        </span>
      </span>
    );
  }
  return (
    <article
      className="landing-chapter"
      ref={chapter}
      data-playing={playing || undefined}
      data-image-drawn={imageDrawn || undefined}
    >
      <div className="landing-chapter-content">
        <p className="overline">
          <span className="chapter-number">{String(number).padStart(2, "0")}</span>
          <Icon size={17} /> {group.title}
        </p>
        <h2>{typed(primary.title, 0)}</h2>
        <p>{typed(primary.description, primary.title.length)}</p>
        <Link className="feature-action" to={featurePath(primary.id)}>
          Explore {primary.title}
        </Link>
        <div className="chapter-links">
          {related.map((feature) => (
            <Link key={feature.id} to={featurePath(feature.id)}>
              {feature.title}
            </Link>
          ))}
        </div>
      </div>
      <div className="chapter-media">
        <img src={`/images/chapter-${group.id}.webp`} alt="" width="990" height="792" loading="lazy" />
        <svg className="chapter-drawing-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0.4" y="0.4" width="99.2" height="99.2" rx="4" ry="5" pathLength="1" />
        </svg>
      </div>
    </article>
  );
}

export function Landing() {
  const s = useStore(),
    [category, setCategory] = useState("All");
  const [revealed, setRevealed] = useState(false);
  const startGuide = useRef<HTMLElement>(null);
  const heroCopy = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!heroCopy.current || !window.IntersectionObserver) return;
    const observer = downwardReveal(
      (item) => item.setAttribute("data-entering", ""),
      (item) => item.removeAttribute("data-entering"),
    );
    for (const item of heroCopy.current.children) observer.observe(item);
    startGuide.current?.querySelectorAll(":scope > div > *").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
  const [heroPhrase, setHeroPhrase] = useState(0);
  const videoStage = useRef<HTMLDivElement>(null);
  const statement = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const heading = statement.current;
    if (!heading || !window.IntersectionObserver) return;
    const observer = downwardReveal(
      () => setRevealed(true),
      () => setRevealed(false),
    );
    observer.observe(heading);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const stage = videoStage.current;
    if (!stage) return;
    let frame = 0;
    const updateVideoCard = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const progress = Math.min(1, Math.max(0, window.scrollY / Math.min(360, window.innerHeight * 0.48)));
        stage.style.setProperty("--video-scroll", progress.toFixed(3));
        document.documentElement.toggleAttribute("data-hero-overlay", window.scrollY < 48);
      });
    };
    updateVideoCard();
    window.addEventListener("scroll", updateVideoCard, { passive: true });
    window.addEventListener("resize", updateVideoCard);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateVideoCard);
      window.removeEventListener("resize", updateVideoCard);
      document.documentElement.removeAttribute("data-hero-overlay");
    };
  }, []);
  const active = recommended(s.listings, emptyProfile);
  const chosen = active
    .filter((x) => category === "All" || x.data.category === category)
    .slice(0, 3);
  return (
    <main id="main" className="landing-page">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="hero-scroll-track">
        <div className="hero-stage" ref={videoStage}>
          <video
            className="hero-motion"
            autoPlay
            onTimeUpdate={({ currentTarget }) => {
              if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                setHeroPhrase(Math.floor(currentTarget.currentTime / 8) % heroPhrases.length);
              }
            }}
            muted
            playsInline
            aria-label="CHAMPUS campus film"
            poster="/media/champus-main.webp"
            src="/media/champus-main-full.mp4"
          />
          <p className="hero-caption">
            Your <span key={heroPhrase}>{heroPhrases[heroPhrase]}</span>
          </p>
        </div>
        </div>
        <div className="hero-introduction">
          <div ref={heroCopy} className="wrap landing-hero-content">
            <p className="overline">Agile curriculum platform</p>
            <h1 id="landing-title">
              From learning
              <br />
              <em>to opportunity.</em>
            </h1>
            <p className="landing-lede">
              Build a course project around a workplace challenge and refine it with lecturer feedback.
            </p>
            <div className="hero-buttons">
              <Link
                className="btn primary"
                to={s.sessionUser ? "/status" : "/sign-in"}
              >
                <GraduationCap size={18} />{" "}
                {s.sessionUser ? "Check status" : "Sign in to your workspace"}
              </Link>
              <Link className="view-all" to="/programs">
                Explore the course guide
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section id="how-it-works" className="wrap landing-story">
        <div className="landing-statement">
          <div className={revealed ? "statement-revealed" : undefined}>
            <h2 ref={statement}>
              Industry briefs in the classroom
            </h2>
            <p>
              Lecturers turn partner briefs into projects. Students submit their work for feedback.
            </p>
            <div className="brief-sequence">
              {[
                ["industry-needs", "Partner brief"],
                ["course-practice", "Course project"],
                ["evidence-review", "Lecturer feedback"],
              ].map(([image, label]) => (
                <figure key={image}>
                  <img src={`/images/features/${image}.webp`} alt="" loading="lazy" />
                  <figcaption>{label}</figcaption>
                </figure>
              ))}
            </div>
          </div>
          <nav className="workspace-folders" aria-label="Explore workspaces">
            {featureGroups.map(({ id, title, features }) => {
              const Icon = features[0].icon;
              return (
                <Link key={id} to={featurePath(features[0].id)}>
                  <span className="window-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <Icon size={20} />
                  {title}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="landing-workflow">
          {featureGroups.map((group, index) => (
            <WorkspaceChapter key={group.id} group={group} number={index + 1} />
          ))}
        </div>
      </section>
      <section ref={startGuide} className="wrap start-guide" aria-labelledby="access-title">
        <div>
          <p className="overline">Account access</p>
          <h2 id="access-title">Your campus account</h2>
          <p>
            Your campus assigns your program and cohort before you sign in.
          </p>
          <Link
            className="btn primary"
            to={s.sessionUser ? "/status" : "/sign-in"}
          >
            {s.sessionUser ? "Check status" : "Sign in with a password"}
          </Link>
        </div>
        <div>
          <p className="overline">Program guide</p>
          <h2>Choose a practice project</h2>
          <p>
            Learn web development by building an issue tracker or a photo gallery.
          </p>
          <Link className="feature-action" to="/programs">
            Explore programs and courses
          </Link>
        </div>
      </section>
      <WorkflowGuide choices={guideFeatures} logoMarquee />
      <section className="explore-band">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="overline">
                <span className="tiny-rule" />
                Opportunity hub
              </p>
              <h2>Explore opportunities</h2>
            </div>
            <Link className="view-all" to="/opportunities">
              View all opportunities
            </Link>
          </div>
          <CategoryFilters
            value={category}
            onChange={setCategory}
            values={[...new Set(active.map((r) => r.data.category))]}
          />
          <CatalogState />
          {!s.catalogLoading &&
            !s.catalogError &&
            (chosen.length ? (
              <div className="card-grid">
                {chosen.map((r) => (
                  <Card key={r.id} row={r} />
                ))}
              </div>
            ) : (
              <Empty
                title="No open opportunities"
                text="Check again when the next listings are published."
              />
            ))}
        </div>
      </section>
    </main>
  );
}
export function Opportunities({ workspace = false }: { workspace?: boolean }) {
  const s = useStore(),
    [q, setQ] = useSearchParams();
  const search = q.get("q") || "",
    category = q.get("category") || "All",
    when = q.get("when") || "all",
    saved = q.get("saved") === "1";
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(q);
    if (v && v !== "All" && v !== "all") n.set(k, v);
    else n.delete(k);
    setQ(n, { replace: true });
  };
  const active = useMemo(
    () => recommended(s.listings, s.profile),
    [s.listings, s.profile],
  );
  const end = new Date();
  end.setDate(end.getDate() + (when === "week" ? 7 : 30));
  const matches = active.filter((r) => {
    const o = r.data;
    return (
      (category === "All" || o.category === category) &&
      (!saved || s.saved.includes(r.id)) &&
      (when === "all" || (!!o.deadline.date && isClosed(o.deadline, end))) &&
      [
        o.title,
        o.organization,
        o.category,
        o.location,
        o.summary,
        ...o.skills.map((sk) => sk.title),
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    );
  });
  return (
    <PageSurface workspace={workspace}>
      <p className="overline">
        <span className="tiny-rule" />
        Opportunity hub
      </p>
      <h1 className="page-title">Opportunities</h1>
      <p className="lede">
        Explore published opportunities and check the requirements before you
        apply.
      </p>
      <div className="search-row">
        <label className="search">
          <Search size={18} />
          <input
            type="search"
            aria-label="Search opportunities"
            placeholder="Search opportunities, skills or organizers"
            value={search}
            onChange={(e) => set("q", e.target.value)}
          />
        </label>
        <label className="filter">
          <SlidersHorizontal size={16} />
          <select
            aria-label="Closing date"
            value={when}
            onChange={(e) => set("when", e.target.value)}
          >
            <option value="all">All deadlines</option>
            <option value="week">Next 7 days</option>
            <option value="month">Next 30 days</option>
          </select>
        </label>
        {s.user && (
          <label className="filter">
            <input
              type="checkbox"
              checked={saved}
              onChange={(e) => set("saved", e.target.checked ? "1" : "")}
            />
            Saved
          </label>
        )}
      </div>
      <CategoryFilters
        value={category}
        onChange={(v) => set("category", v)}
        values={["Competition", "Scholarship", "Mentoring", "Campus program"]}
      />
      <CatalogState />
      {!s.catalogError && !s.catalogLoading && (
        <>
          <p className="muted results-count" role="status">
            {matches.length}{" "}
            {matches.length === 1 ? "opportunity" : "opportunities"}
          </p>
          {matches.length ? (
            <div className="card-grid">
              {matches.map((r) => (
                <Card key={r.id} row={r} />
              ))}
            </div>
          ) : (
            <Empty
              title="No matches"
              text="Try another search or clear the filters."
              action={
                <button className="btn" onClick={() => setQ({})}>
                  Clear filters
                </button>
              }
            />
          )}
        </>
      )}
    </PageSurface>
  );
}
