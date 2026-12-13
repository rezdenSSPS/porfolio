import { useState, useEffect, type ComponentProps } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { fetchWithCache } from "@/lib/api";
import { SEO } from "@/components/SEO";
import { SectionHeader } from "@/components/SectionHeader";
import { ProjectCard } from "@/components/Projects";
import { imageOf } from "@/lib/projects";
import { ProjectStream, type StreamProject } from "@/components/ProjectStream";
import { findLocalizedCaseStudy, localizeProject } from "@/data/caseStudies.en";
import { useLang, type Lang } from "@/lib/i18n";

type Project = ComponentProps<typeof ProjectCard>["project"];

function toStreamProject(raw: Project, lang: Lang): StreamProject {
  const study = findLocalizedCaseStudy(raw.id, raw.title, lang);
  const p = localizeProject(raw, lang);
  const website = study && study.website !== undefined ? study.website : p.websiteUrl;
  return {
    id: p.id,
    title: p.title,
    kind: study?.kind ?? p.category,
    summary: study?.summary ?? p.description,
    image: imageOf(p, 1600) || null,
    websiteUrl: website,
    technologies: p.technologies,
  };
}

export function ProjectsPage() {
  const lang = useLang();
  const en = lang === "en";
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
        setError("error");
      }
    } catch {
      setError("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      {en ? (
        <SEO
          title="Work"
          description="Websites and web apps I've built: a real estate agent's site with its own admin, time tracking for a brewery, courier shift scheduling with an iOS app, and more."
          keywords="portfolio, web development projects, React, Next.js, case studies"
        />
      ) : <SEO
        title="Projekty"
        description="Moje portfolio webových projektů - React, Next.js, TypeScript aplikace. Prohlédněte si reference mé práce a realizační příklady."
        keywords="portfolio, projekty, webová aplikace, React, Next.js, reference, realizace, práce"
      />}
      <main className="min-h-screen pt-16" role="main" aria-busy={loading}>
        <div className="mx-auto max-w-6xl px-6 pt-16 pb-6 sm:pt-20 lg:px-8 lg:pt-24">
          <SectionHeader
            as="h1"
            label={en ? "Work" : "Projekty"}
            title={en ? "Websites and apps I've built" : "Weby a aplikace, které jsem postavil"}
            description={en ? "Business websites, internal tools and prototypes, each built for a real client and the way they work. Keep scrolling, the projects loop." : "Prezentační weby, interní systémy i prototypy. Každý pro konkrétního klienta a jeho provoz. Scrollujte, projekty jdou dokola."}
          />
        </div>

        {error ? (
          <div className="mx-auto max-w-6xl px-6 pb-24 lg:px-8">
            <div className="rounded-2xl border border-border bg-card p-8 text-center" role="alert">
              <p className="text-muted-foreground">{en ? "Couldn't load the projects" : "Projekty se nepodařilo načíst"}</p>
              <button onClick={fetchProjects} className="mt-4 text-sm font-medium text-foreground underline underline-offset-4">
                {en ? "Try again" : "Zkusit znovu"}
              </button>
            </div>
          </div>
        ) : !loading && projects.length === 0 ? (
          <div className="mx-auto max-w-6xl px-6 pb-24 lg:px-8">
            <p className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">
              {en ? "No projects yet" : "Zatím tu nejsou žádné projekty"}
            </p>
          </div>
        ) : loading ? (
          <div className="h-[100svh]" aria-hidden="true" />
        ) : (
          <ProjectStream
            projects={[...projects].sort((a, b) => Number(b.featured) - Number(a.featured)).map((p) => toStreamProject(p, lang))}
            fallback={
              <>
                <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-6 pt-6 pb-24 sm:grid-cols-2 lg:grid-cols-3 lg:px-8">
                  {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
                </div>
                <Footer />
              </>
            }
          />
        )}
      </main>
      {(error || (!loading && projects.length === 0)) && <Footer />}
    </>
  );
}
