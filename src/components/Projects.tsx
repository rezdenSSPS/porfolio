import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchWithCache, prefetch } from "@/lib/api";
import { SectionHeader } from "./SectionHeader";
import { ProjectGallery } from "./ProjectGallery";

interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string | null;
  websiteUrl: string | null;
  technologies: string[];
  images?: { url: string; imageUrl?: string }[];
  featured: boolean;
}

// Optimizes Cloudinary URLs; passes through anything else (e.g. /api/images/:id).
function getOptimizedCloudinaryUrl(url: string, width: number = 600): string {
  if (!url || !url.includes("cloudinary.com")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}

const HOME_LIMIT = 8;

function imageOf(project: Project, width: number) {
  const raw = project.imageUrl || project.images?.[0]?.url || project.images?.[0]?.imageUrl || "";
  return raw ? getOptimizedCloudinaryUrl(raw, width) : "";
}

export function ProjectCard({ project }: { project: Project }) {
  const displayImage = imageOf(project, 720);
  const hasWebsite = project.websiteUrl && project.websiteUrl !== "#";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-foreground/20">
      <Link
        to={`/project/${project.id}`}
        onMouseEnter={() => prefetch(`/api/projects/${project.id}`)}
        className="block aspect-[16/10] overflow-hidden border-b border-border bg-secondary"
        aria-label={`Detail projektu ${project.title}`}
      >
        {displayImage ? (
          <img
            src={displayImage}
            alt={`${project.title}, náhled`}
            width={720}
            height={450}
            loading="lazy"
            decoding="async"
            className="photo-zoom h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-end p-5">
            <span className="text-2xl font-medium leading-tight tracking-[-0.01em] text-subtle-foreground">
              {project.title.split(" - ")[0]}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="font-mono text-xs text-subtle-foreground">{project.category}</p>
        <h3 className="mt-2 text-lg font-medium leading-snug text-foreground">
          <Link to={`/project/${project.id}`} className="hover:underline underline-offset-4 decoration-border">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-[1.6] text-muted-foreground">
          {project.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-4 pt-5">
          {project.technologies.length > 0 && (
            <p className="truncate font-mono text-xs text-subtle-foreground" aria-label="Použité technologie">
              {project.technologies.slice(0, 3).join(", ")}
              {project.technologies.length > 3 && ` +${project.technologies.length - 3}`}
            </p>
          )}
          {hasWebsite && (
            <a
              href={project.websiteUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-sm text-foreground hover:text-accent-ink"
              aria-label={`Otevřít web projektu ${project.title}`}
            >
              Web
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card" aria-hidden="true">
      <div className="aspect-[16/10] bg-secondary" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-24 rounded bg-secondary" />
        <div className="h-5 w-3/4 rounded bg-secondary" />
        <div className="h-3 w-full rounded bg-secondary" />
        <div className="h-3 w-5/6 rounded bg-secondary" />
      </div>
    </div>
  );
}

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWithCache<{ success: boolean; data: Project[] }>("/api/projects");
      if (data.success) {
        setProjects(data.data);
      } else {
        setError("Projekty se nepodařilo načíst");
      }
    } catch {
      setError("Projekty se nepodařilo načíst");
    } finally {
      setLoading(false);
    }
  };

  const shown = [...projects]
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, HOME_LIMIT);

  return (
    <section
      id="projects"
      className="border-t border-border py-16 sm:py-24 lg:py-32"
      aria-labelledby="projects-heading"
      aria-busy={loading}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <SectionHeader
            id="projects-heading"
            title="Weby a aplikace, které jsem postavil"
            description="Prezentační weby, interní systémy i prototypy. Každý pro konkrétního klienta a jeho provoz."
          />
          {projects.length > 0 && (
            <Link
              to="/projects"
              className="-mt-6 mb-6 inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-sm font-medium text-foreground hover:text-accent-ink lg:mt-0 lg:mb-12 lg:self-end"
            >
              Všechny projekty
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
            </Link>
          )}
        </div>

        {error ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center" role="alert">
            <p className="text-muted-foreground">{error}</p>
            <button
              onClick={fetchProjects}
              className="mt-4 text-sm font-medium text-foreground underline underline-offset-4"
            >
              Zkusit znovu
            </button>
          </div>
        ) : (
          loading ? (
            <div aria-hidden="true">
              <div className="flex h-60 items-center justify-center sm:h-[24rem] lg:h-[28rem]">
                <div className="aspect-[16/10] w-[78%] rounded-2xl bg-secondary sm:w-[52%] lg:w-[44%]" />
              </div>
              <div className="mt-6 h-11" />
              <div className="mx-auto mt-8 h-48 max-w-2xl" />
            </div>
          ) : (
            <ProjectGallery
              projects={shown.map((p) => ({
                id: p.id,
                title: p.title,
                category: p.category,
                description: p.description,
                image: imageOf(p, 1200) || null,
                websiteUrl: p.websiteUrl,
                technologies: p.technologies,
              }))}
              fallback={
                <div className="grid grid-cols-1 gap-6 max-sm:[&>*:nth-child(n+4)]:hidden sm:grid-cols-2 lg:grid-cols-3">
                  {shown.map((project) => <ProjectCard key={project.id} project={project} />)}
                </div>
              }
            />
          )
        )}
      </div>
    </section>
  );
}
