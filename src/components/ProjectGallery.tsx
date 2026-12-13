import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { prefetch } from "@/lib/api";
import { lp, useLang } from "@/lib/i18n";
import type { GalleryHandle } from "./three/gallery";

export interface GalleryProject {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string | null;
  websiteUrl: string | null;
  technologies: string[];
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Finished projects as an interactive 3D row: drag or swipe to flip through, click to open.
 * The active project's details sit below as normal text and links, so everything works
 * by keyboard and screen reader too. Without WebGL it shows `fallback` (the card grid).
 */
export function ProjectGallery({
  projects,
  fallback,
  showIndex = false,
  headingLevel = "h3",
}: {
  /** h2 when the gallery sits right under the page's h1 */
  headingLevel?: "h2" | "h3";
  projects: GalleryProject[];
  fallback: ReactNode;
  /** List every project under the details; picking one turns the gallery to it. */
  showIndex?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<GalleryHandle | null>(null);
  const navigate = useNavigate();
  const lang = useLang();
  const en = lang === "en";
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(() => !hasWebGL());
  const [still, setStill] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const activeRef = useRef(0);
  activeRef.current = active;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setStill(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const key = projects.map((p) => p.id + (p.image ?? "")).join("|");

  useEffect(() => {
    const el = wrap.current;
    if (!el || failed || projects.length === 0) return;
    let cancelled = false;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        import("./three/gallery")
          .then(({ mountGallery }) => {
            if (cancelled || !canvas.current) return;
            handle.current = mountGallery(canvas.current, {
              items: projects.map((p) => ({ title: p.title, image: p.image })),
              start: activeRef.current,
              still,
              onActive: setActive,
              onSelect: (i) => navigate(lp(`/project/${projects[i].id}`, lang)),
            });
            setReady(true);
          })
          .catch(() => setFailed(true));
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);

    const ro = new ResizeObserver(() => handle.current?.resize());
    ro.observe(el);
    const mo = new MutationObserver(() => handle.current?.refreshTheme());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelled = true;
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      handle.current?.dispose();
      handle.current = null;
      setReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, still, failed]);

  if (failed) return <>{fallback}</>;

  const n = projects.length;
  const go = (i: number) => {
    const next = Math.max(0, Math.min(n - 1, i));
    setActive(next);
    handle.current?.goTo(next);
  };
  const p = projects[Math.min(active, n - 1)];
  if (!p) return null;
  const hasWebsite = p.websiteUrl && p.websiteUrl !== "#";
  const Heading = headingLevel;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={en ? "Projects" : "Projekty"}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(active - 1);
        if (e.key === "ArrowRight") go(active + 1);
      }}
    >
      <div ref={wrap} className="relative -mx-6 h-60 sm:mx-0 sm:h-[24rem] lg:h-[28rem]">
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full transition-opacity duration-500"
          style={{ opacity: ready ? 1 : 0, touchAction: "pan-y" }}
        />
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => go(active - 1)}
          disabled={active === 0}
          aria-label={en ? "Previous project" : "Předchozí projekt"}
          className="btn-press inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
        >
          <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <p className="font-mono text-sm tabular-nums text-subtle-foreground" aria-live="polite">
          <span className="text-foreground">{pad(active + 1)}</span> / {pad(n)}
          <span className="sr-only">: {p.title}</span>
        </p>
        <button
          type="button"
          onClick={() => go(active + 1)}
          disabled={active === n - 1}
          aria-label={en ? "Next project" : "Další projekt"}
          className="btn-press inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
        >
          <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <div key={p.id} className="gallery-info mx-auto mt-8 max-w-[38rem] text-center">
        <p className="font-mono text-xs text-subtle-foreground">{p.category}</p>
        <Heading className="mt-2 text-balance text-2xl font-medium leading-snug tracking-[-0.01em] text-foreground">
          {p.title}
        </Heading>
        <p className="mt-3 line-clamp-4 text-pretty text-[15px] leading-[1.6] text-muted-foreground sm:line-clamp-none">{p.description}</p>
        {p.technologies.length > 0 && (
          <p className="mt-4 font-mono text-xs text-subtle-foreground" aria-label={en ? "Technologies used" : "Použité technologie"}>
            {p.technologies.join(", ")}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={lp(`/project/${p.id}`, lang)}
            onMouseEnter={() => prefetch(`/api/projects/${p.id}`)}
            className="btn-press inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {en ? "Project details" : "Detail projektu"}
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
          </Link>
          {hasWebsite && (
            <a
              href={p.websiteUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex h-11 items-center gap-1.5 rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground hover:bg-secondary"
            >
              {en ? "Visit website" : "Otevřít web"}
              <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
      {showIndex && n > 1 && (
        <nav aria-label={en ? "Project list" : "Seznam projektů"} className="mt-16 border-t border-border">
          <ol className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
            {projects.map((item, i) => (
              <li key={item.id} className="border-b border-border">
                <button
                  type="button"
                  onClick={() => {
                    go(i);
                    wrap.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
                  }}
                  aria-current={i === active ? "true" : undefined}
                  className={`flex min-h-14 w-full items-baseline gap-4 py-3 text-left transition-colors ${
                    i === active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className={`font-mono text-xs tabular-nums ${i === active ? "text-accent-ink" : "text-subtle-foreground"}`}>
                    {pad(i + 1)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-medium">{item.title.split(" - ")[0]}</span>
                    <span className="block truncate text-xs text-subtle-foreground">{item.category}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  );
}
