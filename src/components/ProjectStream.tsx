import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { prefetch } from "@/lib/api";
import { lp, useLang } from "@/lib/i18n";
import type { StreamHandle } from "./three/projectStream";

export interface StreamProject {
  id: string;
  title: string;
  kind: string;
  summary: string;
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
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Where the first project sits when the stage pins. Slightly before focus, so it is still arriving. */
const START = -0.2;

/**
 * Projects as one endless scroll: a pinned 3D stage where each project opens up into its layers
 * as you scroll, with its text beside it. After the last project the first one comes again and
 * the page quietly jumps back, so scrolling never ends.
 *
 * Text and links are real HTML, so keyboard and screen readers get every project. Without WebGL,
 * or with reduced motion, it shows `fallback` instead.
 */
export function ProjectStream({ projects, fallback }: { projects: StreamProject[]; fallback: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const counter = useRef<HTMLSpanElement>(null);
  const handle = useRef<StreamHandle | null>(null);
  const jump = useRef<(i: number) => void>(() => {});
  const navigate = useNavigate();
  const lang = useLang();
  const en = lang === "en";
  const [ready, setReady] = useState(false);
  const [failed] = useState(() => !hasWebGL());
  const [still, setStill] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const n = projects.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setStill(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const key = projects.map((p) => p.id + (p.image ?? "")).join("|");

  useEffect(() => {
    const el = stage.current;
    if (!el || failed || still || n === 0) return;
    let cancelled = false;
    let top = 0; // page offset where the stage pins
    let seg = 1; // scroll pixels per project
    let target = START;
    let shown = START;
    let raf = 0;
    let active = -1;

    const measure = () => {
      const vh = window.innerHeight;
      seg = Math.round(vh * (vh > window.innerWidth ? 0.95 : 1.1));
      el.style.height = `${vh + seg * (n + 0.6)}px`;
      top = el.getBoundingClientRect().top + window.scrollY;
    };

    const read = () => {
      let y = window.scrollY;
      // past the end of the loop: jump back one full round, to the same picture
      if (n > 1 && y >= top + seg * n) {
        const back = Math.floor((y - top) / (seg * n)) * seg * n;
        y -= back;
        window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
        shown -= back / seg;
      }
      target = START + (y - top) / seg;
    };

    const apply = (p: number) => {
      const looping = n > 1 && p >= START;
      handle.current?.setPosition(p, looping);
      let best = 0, bestD = Infinity;
      for (let i = 0; i < n; i++) {
        let d = p - i;
        if (looping) {
          d = ((d % n) + n) % n;
          if (d >= n / 2) d -= n;
        }
        if (Math.abs(d) < bestD) {
          bestD = Math.abs(d);
          best = i;
        }
        const node = panels.current[i];
        if (!node) continue;
        const o = 1 - smooth(0.16, 0.42, Math.abs(d));
        node.style.opacity = String(o);
        node.style.transform = `translate3d(0, ${(-d * 70).toFixed(1)}px, 0)`;
        const on = o > 0.5;
        node.style.visibility = o < 0.02 ? "hidden" : "visible";
        node.style.pointerEvents = on ? "auto" : "none";
        node.setAttribute("aria-hidden", on ? "false" : "true");
      }
      if (best !== active) {
        active = best;
        dots.current.forEach((dot, i) => dot?.setAttribute("aria-current", i === best ? "true" : "false"));
        if (counter.current) counter.current.textContent = pad(best + 1);
      }
    };

    const tick = () => {
      raf = 0;
      shown += (target - shown) * 0.14;
      if (Math.abs(target - shown) < 0.0005) shown = target;
      apply(shown);
      if (shown !== target) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      read();
      kick();
    };

    jump.current = (i: number) => {
      const p = START + (window.scrollY - top) / seg;
      // forwards to the next time project i is in focus
      let k = i;
      while (k < p - 0.5) k += n;
      window.scrollTo({ top: top + (k - START) * seg, behavior: "smooth" });
    };

    measure();
    read();
    shown = target;
    apply(shown);

    import("./three/projectStream")
      .then(async ({ mountStream }) => {
        try {
          await Promise.all([
            document.fonts.load(`500 40px "Geist Variable"`),
            document.fonts.load(`400 40px "Geist Mono Variable"`),
          ]);
        } catch {
          /* draw with the fallback font */
        }
        if (cancelled || !canvas.current) return;
        handle.current = mountStream(canvas.current, {
          items: projects.map((p) => ({
            title: p.title,
            kind: p.kind,
            image: p.image,
            url: p.websiteUrl,
            technologies: p.technologies,
          })),
          onSelect: (i) => navigate(lp(`/project/${projects[i].id}`, lang)),
        });
        handle.current.setPosition(shown, n > 1 && shown >= START);
        setReady(true);
      })
      .catch(() => {});

    const onResize = () => {
      measure();
      read();
      handle.current?.resize();
      kick();
    };
    const mo = new MutationObserver(() => handle.current?.refreshTheme());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      handle.current?.dispose();
      handle.current = null;
      el.style.height = "";
      setReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, still, failed]);

  if (failed || still || n === 0) return <>{fallback}</>;

  return (
    <div ref={stage} className="relative" style={{ height: `${(n + 1.6) * 100}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full transition-opacity duration-700"
          style={{ opacity: ready ? 1 : 0 }}
        />

        {/* text for each project; only the one in focus is visible */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 top-16">
          <div className="relative mx-auto h-full max-w-6xl px-6 lg:px-8">
            {projects.map((p, i) => {
              const hasWebsite = p.websiteUrl && p.websiteUrl !== "#";
              return (
                <div
                  key={p.id}
                  ref={(node) => {
                    panels.current[i] = node;
                  }}
                  className="absolute inset-x-6 bottom-8 max-w-[26rem] will-change-transform sm:bottom-12 lg:inset-x-8 lg:bottom-auto lg:top-1/2 lg:-mt-36"
                  style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? "visible" : "hidden" }}
                >
                  <p className="font-mono text-xs tabular-nums text-subtle-foreground">
                    {pad(i + 1)} / {pad(n)}
                  </p>
                  <h2 className="mt-2 text-balance text-2xl font-medium leading-snug tracking-[-0.01em] text-foreground lg:text-[1.75rem]">
                    {p.title.split(" - ")[0]}
                  </h2>
                  <p className="mt-3 line-clamp-3 text-pretty text-[15px] leading-[1.6] text-muted-foreground lg:line-clamp-none">
                    {p.summary}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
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
                        className="btn-press inline-flex h-11 items-center gap-1.5 rounded-lg border border-border bg-card/80 px-5 text-sm font-medium text-foreground backdrop-blur hover:bg-secondary"
                      >
                        {en ? "Visit website" : "Otevřít web"}
                        <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* where you are in the loop; each mark jumps to its project */}
        <nav
          aria-label={en ? "Projects" : "Projekty"}
          className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-1 sm:flex"
        >
          <span className="mb-2 font-mono text-xs tabular-nums text-subtle-foreground">
            <span ref={counter} className="text-foreground">01</span>/{pad(n)}
          </span>
          {projects.map((p, i) => (
            <button
              key={p.id}
              ref={(node) => {
                dots.current[i] = node;
              }}
              type="button"
              aria-current={i === 0 ? "true" : "false"}
              aria-label={`${pad(i + 1)}: ${p.title.split(" - ")[0]}`}
              onClick={() => jump.current(i)}
              className="group flex h-6 w-8 items-center justify-end"
            >
              <span className="block h-px w-3 bg-subtle-foreground transition-all duration-300 group-hover:w-5 group-hover:bg-foreground group-aria-[current=true]:w-6 group-aria-[current=true]:bg-accent group-aria-[current=true]:h-0.5" />
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
