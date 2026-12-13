import { useState, useEffect, type ComponentProps } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { fetchWithCache } from "@/lib/api";
import { SEO } from "@/components/SEO";
import { SectionHeader } from "@/components/SectionHeader";
import { ProjectCard } from "@/components/Projects";
import { toGalleryProject } from "@/lib/projects";
import { ProjectGallery } from "@/components/ProjectGallery";

type Project = ComponentProps<typeof ProjectCard>["project"];

export function ProjectsPage() {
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

  return (
    <>
      <Navbar />
      <SEO
        title="Projekty"
        description="Moje portfolio webových projektů - React, Next.js, TypeScript aplikace. Prohlédněte si reference mé práce a realizační příklady."
        keywords="portfolio, projekty, webová aplikace, React, Next.js, reference, realizace, práce"
      />
      <main className="min-h-screen pt-16" role="main" aria-busy={loading}>
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20 lg:px-8 lg:py-24">
          <SectionHeader
            as="h1"
            label="Projekty"
            title="Weby a aplikace, které jsem postavil"
            description="Prezentační weby, interní systémy i prototypy. Každý pro konkrétního klienta a jeho provoz."
          />

          {error ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center" role="alert">
              <p className="text-muted-foreground">{error}</p>
              <button onClick={fetchProjects} className="mt-4 text-sm font-medium text-foreground underline underline-offset-4">
                Zkusit znovu
              </button>
            </div>
          ) : !loading && projects.length === 0 ? (
            <p className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">
              Zatím tu nejsou žádné projekty
            </p>
          ) : loading ? (
            <div aria-hidden="true">
              <div className="flex h-60 items-center justify-center sm:h-[24rem] lg:h-[28rem]">
                <div className="aspect-[16/10] w-[78%] rounded-2xl bg-secondary sm:w-[52%] lg:w-[44%]" />
              </div>
              <div className="mt-6 h-11" />
              <div className="mx-auto mt-8 h-48 max-w-2xl" />
            </div>
          ) : (
            <ProjectGallery
              showIndex
              headingLevel="h2"
              projects={[...projects].sort((a, b) => Number(b.featured) - Number(a.featured)).map(toGalleryProject)}
              fallback={
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
                </div>
              }
            />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
