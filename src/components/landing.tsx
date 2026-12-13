/**
 * Building blocks shared by the service pages and the industry pages.
 */
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Plus } from "lucide-react";
import { fetchWithCache } from "@/lib/api";
import type { Faq, Step } from "@/data/pages";

export const container = "mx-auto max-w-6xl px-6 lg:px-8";
export const sectionY = "border-t border-border py-16 sm:py-20 lg:py-24";

export const btnPrimary =
  "btn-press inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90";
export const btnSecondary =
  "inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary";

export function Breadcrumbs({ items }: { items: { name: string; to?: string }[] }) {
  return (
    <nav aria-label="Drobečková navigace" className="mb-6 text-sm text-subtle-foreground">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.to ? (
              <Link to={it.to} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-foreground hover:underline md:min-h-0">
                {it.name}
              </Link>
            ) : (
              <span aria-current="page" className="text-muted-foreground">{it.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function H2({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="max-w-2xl text-3xl font-medium leading-[1.15] tracking-[-0.02em] text-foreground sm:text-4xl">
      {children}
    </h2>
  );
}

export function CheckList({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="grid grid-cols-1 gap-x-10 sm:grid-cols-2" aria-label={label}>
      {items.map((it) => (
        <li key={it} className="flex items-start gap-3 border-t border-border py-4 text-foreground">
          <Check size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-accent-ink" aria-hidden="true" />
          {it}
        </li>
      ))}
    </ul>
  );
}

export function Steps({ steps, numbered = true }: { steps: Step[]; numbered?: boolean }) {
  return (
    <ol className={`grid grid-cols-1 gap-x-8 sm:grid-cols-2 ${steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {steps.map((s, i) => (
        <li key={s.title} className="relative border-t border-border pt-6 pb-8">
          {numbered && <span className="font-mono text-sm tabular-nums text-accent-ink">{String(i + 1).padStart(2, "0")}</span>}
          <h3 className={`${numbered ? "mt-4" : ""} text-lg font-medium text-foreground`}>{s.title}</h3>
          <p className="mt-2 text-sm leading-[1.6] text-muted-foreground">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export function FaqList({ faq }: { faq: Faq[] }) {
  return (
    <div className="border-b border-border">
      {faq.map((f) => (
        <details key={f.q} className="group border-t border-border">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium text-foreground [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" />
          </summary>
          <p className="max-w-3xl pb-6 leading-[1.7] text-muted-foreground">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
}

/** Real portfolio projects, picked by the start of their title. Nothing shows until they load. */
export function ExampleProjects({ titles, note }: { titles: string[]; note?: string }) {
  const [projects, setProjects] = useState<Project[] | null>(null);

  useEffect(() => {
    if (!titles.length) return;
    let alive = true;
    fetchWithCache<{ success: boolean; data: Project[] }>("/api/projects")
      .then((res) => {
        if (!alive) return;
        const all = res.data ?? [];
        setProjects(titles.map((t) => all.find((p) => p.title.startsWith(t))).filter((p): p is Project => !!p));
      })
      .catch(() => alive && setProjects([]));
    return () => {
      alive = false;
    };
  }, [titles]);

  return (
    <div>
      {note && <p className="mb-8 max-w-2xl leading-[1.7] text-muted-foreground">{note}</p>}
      {titles.length > 0 && (
        <ul className="grid grid-cols-1 gap-x-8 md:grid-cols-3" aria-busy={projects === null}>
          {(projects ?? titles.map(() => null)).map((p, i) =>
            p ? (
              <li key={p.id} className="border-t border-border">
                <Link to={`/project/${p.id}`} className="group block py-6">
                  <p className="text-sm text-subtle-foreground">{p.category}</p>
                  <h3 className="mt-2 text-lg font-medium text-foreground underline-offset-4 group-hover:underline">
                    {p.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-[1.6] text-muted-foreground">{p.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                    Detail projektu
                    <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
                  </span>
                </Link>
              </li>
            ) : (
              <li key={`s${i}`} className="h-48 border-t border-border" aria-hidden="true" />
            ),
          )}
        </ul>
      )}
      <Link to="/projects" className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        Všechny projekty
        <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
      </Link>
    </div>
  );
}

export function ClosingCta({ title, text, to, label }: { title: string; text: string; to: string; label: string }) {
  return (
    <section className={sectionY} aria-labelledby="cta-title">
      <div className={`${container} grid grid-cols-1 items-end gap-8 lg:grid-cols-[1.4fr_1fr]`}>
        <div>
          <H2 id="cta-title">{title}</H2>
          <p className="mt-4 max-w-xl text-lg leading-[1.6] text-muted-foreground">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link to={to} className={btnPrimary}>
            {label}
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
          </Link>
          <Link to="/contact" className={btnSecondary}>Napsat nebo zavolat</Link>
        </div>
      </div>
    </section>
  );
}
