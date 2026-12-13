import type { GalleryProject } from "@/components/ProjectGallery";

export interface Project {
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
export function getOptimizedCloudinaryUrl(url: string, width: number = 600): string {
  if (!url || !url.includes("cloudinary.com")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}


export function imageOf(project: Project, width: number) {
  const raw = project.imageUrl || project.images?.[0]?.url || project.images?.[0]?.imageUrl || "";
  return raw ? getOptimizedCloudinaryUrl(raw, width) : "";
}

export function toGalleryProject(p: Project): GalleryProject {
  return {
    id: p.id,
    title: p.title,
    category: p.category,
    description: p.description,
    image: imageOf(p, 1200) || null,
    websiteUrl: p.websiteUrl,
    technologies: p.technologies,
  };
}

