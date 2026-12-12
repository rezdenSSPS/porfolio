import { ArrowLeft, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "./SEO";
import { fetchWithCache } from "@/lib/api";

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
  images: ProjectImage[];
}

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
    
    if (id) {
      fetchProject(id);
    }
  }, [id]);

  const fetchProject = async (projectId: string) => {
    try {
      const data = await fetchWithCache<{success: boolean, data: Project}>(
        `/api/projects/${projectId}`
      );
      
      if (data.success) {
        setProject(data.data);
      } else {
        setError('Projekt nebyl nalezen');
      }
    } catch {
      setError('Projekt se nepodařilo načíst');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    navigate('/');
    // Scroll to projects section after navigation
    setTimeout(() => {
      const projectsSection = document.getElementById('projects');
      if (projectsSection) {
        projectsSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  // Get all images including main image
  const getAllImages = () => {
    if (!project) return [];
    const images: { url: string; alt: string }[] = [];
    const seen = new Set<string>();

    const add = (url: string | undefined | null, alt: string) => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      images.push({ url, alt });
    };

    // Gallery images first, in order. The API returns them with `imageUrl`.
    if (project.images && project.images.length > 0) {
      [...project.images]
        .sort((a, b) => a.order - b.order)
        .forEach((img) => add(img.imageUrl || img.url, img.alt || project.title));
    }

    // Include the primary image if it isn't already part of the gallery
    // (deduped by URL, so no "ghost" duplicate slide).
    add(project.imageUrl, project.title);

    return images;
  };

  const images = getAllImages();

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-foreground" role="status" aria-label="Načítání" />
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
            <p className="mb-6 text-muted-foreground">{error || 'Projekt nebyl nalezen'}</p>
            <button
              onClick={goBack}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
              Zpět na projekty
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const hasWebsite = project.websiteUrl && project.websiteUrl !== '#';

  return (
    <>
      <Navbar />
      <SEO 
        title={`${project.title} - Projekt`}
        description={project.description}
        keywords={`${project.title}, ${project.category}, ${project.technologies.join(', ')}, projekt, realizace, webová aplikace`}
        ogImage={project.imageUrl || undefined}
      />
      <main className="min-h-screen pt-16" role="main">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="py-8">
            <button
              onClick={goBack}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
              Zpět na projekty
            </button>
          </div>

          <div className="max-w-3xl">
            <p className="font-mono text-xs text-subtle-foreground">{project.category}</p>
            <h1 className="mt-3 text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
              {project.title}
            </h1>
          </div>

          {/* Gallery */}
          <div className="mt-10">
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-secondary">
              {images.length > 0 ? (
                <>
                  <img
                    src={images[currentImageIndex].url}
                    alt={images[currentImageIndex].alt}
                    className="h-full w-full object-cover object-top"
                  />
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className="absolute left-4 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border border-border bg-card/90 text-foreground backdrop-blur transition-colors hover:bg-card"
                        aria-label="Předchozí obrázek"
                      >
                        <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute right-4 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border border-border bg-card/90 text-foreground backdrop-blur transition-colors hover:bg-card"
                        aria-label="Další obrázek"
                      >
                        <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                      <p className="absolute bottom-4 right-4 rounded-md bg-card/90 px-2 py-1 font-mono text-xs tabular-nums text-muted-foreground backdrop-blur">
                        {currentImageIndex + 1} / {images.length}
                      </p>
                    </>
                  )}
                </>
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <span className="text-sm text-subtle-foreground">Náhled zatím není k dispozici</span>
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg border transition-[border-color,opacity] ${
                      index === currentImageIndex ? "border-foreground/50" : "border-border opacity-60 hover:opacity-100"
                    }`}
                    aria-label={`Obrázek ${index + 1}`}
                    aria-current={index === currentImageIndex}
                  >
                    <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="grid grid-cols-1 gap-12 py-16 lg:grid-cols-3 lg:py-20">
            <div className="lg:col-span-2">
              <h2 className="text-xl font-medium text-foreground">O projektu</h2>
              <p className="mt-4 text-lg leading-[1.7] text-muted-foreground">{project.description}</p>
            </div>

            <aside className="lg:col-span-1">
              <div className="sticky top-24 rounded-2xl border border-border bg-card p-6">
                <dl className="space-y-5">
                  <div>
                    <dt className="text-sm text-muted-foreground">Kategorie</dt>
                    <dd className="mt-1 text-foreground">{project.category}</dd>
                  </div>
                  {project.technologies.length > 0 && (
                    <div>
                      <dt className="text-sm text-muted-foreground">Technologie</dt>
                      <dd className="mt-2 flex flex-wrap gap-1.5">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-xs text-foreground"
                          >
                            {tech}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>

                {hasWebsite && (
                  <a
                    href={project.websiteUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-[background-color,transform] hover:bg-primary/90 active:scale-[0.98]"
                  >
                    Otevřít web
                    <ExternalLink size={16} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                )}
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
