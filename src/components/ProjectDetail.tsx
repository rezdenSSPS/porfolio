import { ArrowLeft, ArrowRight, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect, type ReactNode } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "./SEO";
import { CaseScene3D } from "./CaseScene3D";
import { fetchWithCache } from "@/lib/api";
import { findLocalizedCaseStudy, localizeProject } from "@/data/caseStudies.en";
import { lp, useLang } from "@/lib/i18n";

const copy = {
  cs: {
    loading: "Načítání",
    notFound: "Projekt nebyl nalezen",
    loadFailed: "Projekt se nepodařilo načíst",
    back: "Zpět na projekty",
    client: "Klient",
    field: "Obor",
    year: "Rok",
    role: "Moje role",
    category: "Kategorie",
    caseStudy: "Případová studie",
    keywords: "případová studie, realizace",
    openSite: "Otevřít web",
    similar: "Chci něco podobného",
    problem: "Výchozí situace",
    built: "Co jsem postavil",
    how: "Jak to funguje",
    tech: "Technologie",
    result: "Výsledek",
    about: "O projektu",
    shots: "Ukázky",
    prevImg: "Předchozí obrázek",
    nextImg: "Další obrázek",
    img: "Obrázek",
    nextSteps: "Další kroky",
    nextProject: "Další projekt",
    moreWork: "Další práce",
    allProjects: "Všechny projekty",
    askKicker: "Máte podobný problém?",
    ask: "Napište mi, ozvu se do 24 hodin",
    quoteOpen: "„",
    quoteClose: "“",
  },
  en: {
    loading: "Loading",
    notFound: "Project not found",
    loadFailed: "Couldn't load the project",
    back: "Back to projects",
    client: "Client",
    field: "Industry",
    year: "Year",
    role: "My role",
    category: "Category",
    caseStudy: "Case study",
    keywords: "case study, web development",
    openSite: "Visit website",
    similar: "I want something like this",
    problem: "The challenge",
    built: "What I built",
    how: "How it works",
    tech: "Technologies",
    result: "Results",
    about: "About the project",
    shots: "Screenshots",
    prevImg: "Previous image",
    nextImg: "Next image",
    img: "Image",
    nextSteps: "Next steps",
    nextProject: "Next project",
    moreWork: "More work",
    allProjects: "All projects",
    askKicker: "Facing a similar problem?",
    ask: "Write to me, I'll reply within 24 hours",
    quoteOpen: "“",
    quoteClose: "”",
  },
};

interface ProjectImage {
  id: string;
  // The API returns gallery images with the `imageUrl` field (older code/paths
  // may use `url`), so both are accepted.
  imageUrl?: string;
  url?: string;
  alt?: string | null;
  order: number;
}

interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string | null;
  websiteUrl: string | null;
  technologies: string[];
  featured: boolean;
  order?: number;
  images: ProjectImage[];
}

/** One numbered block of the case study: heading on the left, content on the right. */
function Chapter({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-6 border-t border-border py-12 sm:py-16 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-4">
        <p className="font-mono text-xs text-subtle-foreground">{n}</p>
        <h2 className="mt-2 text-2xl font-medium tracking-[-0.01em] text-foreground">{title}</h2>
      </div>
      <div className="lg:col-span-8">{children}</div>
    </section>
  );
}

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const lang = useLang();
  const t = copy[lang];
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [all, setAll] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setCurrentImageIndex(0);
    fetchWithCache<{ success: boolean; data: Project }>(`/api/projects/${id}`)
      .then((data) => {
        if (cancelled) return;
        if (data.success) setProject(data.data);
        else setError(t.notFound);
      })
      .catch(() => !cancelled && setError(t.loadFailed))
      .finally(() => !cancelled && setLoading(false));
    // the list is only for the "next project" link; failing it changes nothing else
    fetchWithCache<{ success: boolean; data: Project[] }>("/api/projects")
      .then((data) => !cancelled && data.success && setAll(data.data))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const goBack = () => {
    navigate(lp("/", lang));
    setTimeout(() => {
      document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const getAllImages = () => {
    if (!project) return [];
    const images: { url: string; alt: string }[] = [];
    const seen = new Set<string>();
    const add = (url: string | undefined | null, alt: string) => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      images.push({ url, alt });
    };
    if (project.images && project.images.length > 0) {
      [...project.images]
        .sort((a, b) => a.order - b.order)
        .forEach((img) => add(img.imageUrl || img.url, img.alt || project.title));
    }
    add(project.imageUrl, project.title);
    return images;
  };

  const images = getAllImages();
  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-foreground" role="status" aria-label={t.loading} />
        </div>
        <Footer />
      </>
    );
  }

  if (error || !project) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <p className="mb-6 text-muted-foreground">{error || t.notFound}</p>
            <button
              onClick={goBack}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
              {t.back}
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const cs = findLocalizedCaseStudy(project.id, project.title, lang);
  const shown = localizeProject(project, lang);
  const rawWebsite = cs && cs.website !== undefined ? cs.website : project.websiteUrl;
  const website = rawWebsite && rawWebsite !== "#" ? rawWebsite : null;
  const heroImage = project.imageUrl || images[0]?.url || null;

  const sorted = [...all].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const idx = sorted.findIndex((p) => p.id === project.id);
  const next = idx >= 0 && sorted.length > 1 ? sorted[(idx + 1) % sorted.length] : null;

  const meta: { label: string; value: string }[] = cs
    ? [
        { label: t.client, value: cs.client },
        { label: t.field, value: cs.field },
        ...(cs.year ? [{ label: t.year, value: cs.year }] : []),
        { label: t.role, value: cs.role },
      ]
    : [{ label: t.category, value: shown.category }];

  let chapter = 0;
  const num = () => String(++chapter).padStart(2, "0");

  return (
    <>
      <Navbar />
      <SEO
        title={`${shown.title} - ${t.caseStudy}`}
        description={cs?.summary ?? shown.description}
        keywords={`${shown.title}, ${shown.category}, ${project.technologies.join(", ")}, ${t.keywords}`}
        ogImage={project.imageUrl || undefined}
        ogType="article"
      />
      <main className="min-h-screen pt-16" role="main">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="py-6 sm:py-8">
            <button
              onClick={goBack}
              className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
              {t.back}
            </button>
          </div>

          {/* Header: story on the left, the build in 3D on the right */}
          <header className="grid grid-cols-1 items-center gap-8 pb-12 lg:grid-cols-12 lg:gap-10 lg:pb-16">
            <div className="lg:col-span-5">
              <p className="text-sm text-subtle-foreground">{cs?.kind ?? shown.category}</p>
              <h1 className="mt-3 text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
                {shown.title}
              </h1>
              <p className="mt-5 text-lg leading-[1.6] text-muted-foreground">{cs?.summary ?? shown.description}</p>

              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-6">
                {meta.map((m) => (
                  <div key={m.label}>
                    <dt className="text-sm text-subtle-foreground">{m.label}</dt>
                    <dd className="mt-1 text-foreground">{m.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 flex flex-wrap gap-3">
                {website && (
                  <a
                    href={website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 btn-press"
                  >
                    {t.openSite}
                    <ExternalLink size={16} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                )}
                <Link
                  to={lp("/contact", lang)}
                  className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium btn-press ${
                    website
                      ? "border border-border bg-card text-foreground hover:bg-secondary"
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                  }`}
                >
                  {t.similar}
                  <ArrowRight size={16} strokeWidth={1.5} className="btn-arrow transition-transform" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="-mx-6 sm:mx-0 lg:col-span-7">
              <CaseScene3D image={heroImage} extra={cs?.extra} />
            </div>
          </header>

          {cs ? (
            <>
              <Chapter n={num()} title={t.problem}>
                <div className="max-w-2xl space-y-4 text-lg leading-[1.7] text-muted-foreground">
                  {cs.problem.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </Chapter>

              <Chapter n={num()} title={t.built}>
                <ul className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                  {cs.built.map((b) => (
                    <li key={b.title} className="border-t border-border py-5 first:border-t-0 sm:[&:nth-child(2)]:border-t-0 first:pt-0 sm:[&:nth-child(2)]:pt-0">
                      <h3 className="font-medium text-foreground">{b.title}</h3>
                      <p className="mt-1.5 leading-[1.6] text-muted-foreground">{b.text}</p>
                    </li>
                  ))}
                </ul>
              </Chapter>

              <Chapter n={num()} title={t.how}>
                <p className="max-w-2xl text-lg leading-[1.7] text-muted-foreground">{cs.how}</p>
                {project.technologies.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-1.5" aria-label={t.tech}>
                    {project.technologies.map((tech) => (
                      <li key={tech} className="rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-xs text-foreground">
                        {tech}
                      </li>
                    ))}
                  </ul>
                )}
              </Chapter>

              <Chapter n={num()} title={t.result}>
                <dl className="grid grid-cols-1 gap-8 sm:grid-cols-3">
                  {cs.results.map((r) => (
                    <div key={r.label}>
                      <dt className="text-3xl font-medium tracking-[-0.02em] text-foreground tabular-nums sm:text-4xl">{r.value}</dt>
                      <dd className="mt-2 leading-[1.5] text-muted-foreground">{r.label}</dd>
                    </div>
                  ))}
                </dl>
                {cs.note && (
                  <p className="mt-8 max-w-2xl rounded-xl border border-border bg-card px-5 py-4 text-sm leading-[1.6] text-muted-foreground">
                    {cs.note}
                  </p>
                )}
              </Chapter>

              {cs.quote && (
                <section className="border-t border-border py-12 sm:py-16">
                  <figure className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
                    <figcaption className="order-last lg:order-first lg:col-span-4">
                      <p className="font-medium text-foreground">{cs.quote.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{cs.quote.role}</p>
                    </figcaption>
                    <blockquote className="lg:col-span-8">
                      <p className="text-2xl font-medium leading-[1.4] tracking-[-0.01em] text-foreground sm:text-[1.75rem]">
                        <span className="text-accent-ink">{t.quoteOpen}</span>
                        {cs.quote.text}
                        <span className="text-accent-ink">{t.quoteClose}</span>
                      </p>
                    </blockquote>
                  </figure>
                </section>
              )}
            </>
          ) : (
            <Chapter n={num()} title={t.about}>
              <p className="max-w-2xl text-lg leading-[1.7] text-muted-foreground">{shown.description}</p>
              {project.technologies.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-1.5" aria-label={t.tech}>
                  {project.technologies.map((tech) => (
                    <li key={tech} className="rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-xs text-foreground">
                      {tech}
                    </li>
                  ))}
                </ul>
              )}
            </Chapter>
          )}

          {/* Screenshots, flat and full size */}
          {images.length > 0 && (
            <section className="border-t border-border py-12 sm:py-16" aria-label={t.shots}>
              <h2 className="mb-6 text-2xl font-medium tracking-[-0.01em] text-foreground">{t.shots}</h2>
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-secondary">
                <img
                  src={images[currentImageIndex].url}
                  alt={images[currentImageIndex].alt}
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-border bg-card/90 text-foreground backdrop-blur transition-colors hover:bg-card"
                      aria-label={t.prevImg}
                    >
                      <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-border bg-card/90 text-foreground backdrop-blur transition-colors hover:bg-card"
                      aria-label={t.nextImg}
                    >
                      <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                    <p className="absolute bottom-4 right-4 rounded-md bg-card/90 px-2 py-1 font-mono text-xs tabular-nums text-muted-foreground backdrop-blur">
                      {currentImageIndex + 1} / {images.length}
                    </p>
                  </>
                )}
              </div>
              {images.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                  {images.map((img, index) => (
                    <button
                      key={img.url}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg border transition-[border-color,opacity] ${
                        index === currentImageIndex ? "border-foreground/50" : "border-border opacity-60 hover:opacity-100"
                      }`}
                      aria-label={`${t.img} ${index + 1}`}
                      aria-current={index === currentImageIndex}
                    >
                      <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Next project and the ask */}
          <nav className="grid grid-cols-1 gap-4 border-t border-border py-12 sm:py-16 md:grid-cols-2" aria-label={t.nextSteps}>
            {next ? (
              <Link
                to={lp(`/project/${next.id}`, lang)}
                className="group flex min-h-32 flex-col justify-between rounded-2xl border border-border bg-card p-6 transition-colors hover:bg-secondary"
              >
                <span className="text-sm text-subtle-foreground">{t.nextProject}</span>
                <span className="mt-6 flex items-end justify-between gap-4">
                  <span className="text-xl font-medium text-foreground">{localizeProject(next, lang).title}</span>
                  <ArrowRight size={20} strokeWidth={1.5} className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ) : (
              <Link
                to={lp("/projects", lang)}
                className="group flex min-h-32 flex-col justify-between rounded-2xl border border-border bg-card p-6 transition-colors hover:bg-secondary"
              >
                <span className="text-sm text-subtle-foreground">{t.moreWork}</span>
                <span className="mt-6 flex items-end justify-between gap-4">
                  <span className="text-xl font-medium text-foreground">{t.allProjects}</span>
                  <ArrowRight size={20} strokeWidth={1.5} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                </span>
              </Link>
            )}
            <Link
              to={lp("/contact", lang)}
              className="group flex min-h-32 flex-col justify-between rounded-2xl bg-primary p-6 text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <span className="text-sm opacity-70">{t.askKicker}</span>
              <span className="mt-6 flex items-end justify-between gap-4">
                <span className="text-xl font-medium">{t.ask}</span>
                <ArrowRight size={20} strokeWidth={1.5} className="shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}
