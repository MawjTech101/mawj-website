import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProjectDetail } from "@/components/portfolio/ProjectDetail";
import type { Project } from "@/lib/types";
import {
  getProjectBySlug as getProjectFromDB,
  getProjects,
} from "@/services/portfolio.service";

// Local fallback data
import {
  getProjectBySlug as getLocalProjectBySlug,
  getAllProjects as getLocalProjects,
} from "@/lib/portfolio-data";

export async function generateStaticParams() {
  try {
    const dbProjects = await getProjects();
    if (dbProjects.length > 0) return dbProjects.map((p) => ({ slug: p.slug }));
  } catch {
    // Fallback to local data
  }
  const projects = getLocalProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

async function resolveProject(slug: string): Promise<Project | null> {
  try {
    const dbProject = await getProjectFromDB(slug);
    if (dbProject) return dbProject;
  } catch {
    // Fallback to local data
  }
  return getLocalProjectBySlug(slug) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await resolveProject(slug);
  if (!project) return { title: "Project Not Found" };

  return {
    title: project.title,
    description: project.short_description,
    openGraph: {
      title: project.title,
      description: project.short_description,
      images: project.thumbnail ? [project.thumbnail] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | Mawj`,
      description: project.short_description,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await resolveProject(slug);

  if (!project) notFound();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.short_description,
          ...(project.thumbnail
            ? { image: `https://mawjtech.com${project.thumbnail}` }
            : {}),
          url: `https://mawjtech.com/portfolio/${project.slug}`,
          author: {
            "@type": "Organization",
            name: "Mawj",
          },
          dateCreated: project.created_at,
          keywords: project.tech_stack.join(", "),
        }}
      />
      <ProjectDetail project={project} />
    </>
  );
}
