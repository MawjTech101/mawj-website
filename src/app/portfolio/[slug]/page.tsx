import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/seo/JsonLd";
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
    <div className="py-24 px-6 md:px-12">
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
      <div className="max-w-[900px] mx-auto">
        {/* Header */}
        <div className="mb-12">
          <Link
            href="/portfolio"
            className="text-sm text-mawj-text-secondary hover:text-mawj-purple transition-colors mb-6 inline-block"
          >
            &larr; Back to Portfolio
          </Link>

          <div className="flex items-center gap-3 mb-4">
            <Badge variant="purple">
              {project.project_type === "case-study"
                ? "Case Study"
                : "Our Product"}
            </Badge>
            {project.categories.map((cat) => (
              <Badge key={cat}>{cat}</Badge>
            ))}
          </div>

          <h1 className="font-display font-bold text-4xl md:text-5xl leading-tight mb-4">
            {project.title}
          </h1>
          <p className="text-lg text-mawj-text-secondary leading-relaxed">
            {project.short_description}
          </p>
        </div>

        {/* Thumbnail */}
        {project.thumbnail && (
          <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-12 bg-mawj-dark-surface border border-mawj-dark-border">
            <Image
              src={project.thumbnail}
              alt={project.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Description */}
        <section className="mb-12">
          <SectionLabel>About</SectionLabel>
          <div className="text-mawj-text-secondary leading-relaxed whitespace-pre-line">
            {project.long_description}
          </div>
        </section>

        {/* Challenge */}
        {project.challenge && (
          <section className="mb-12">
            <SectionLabel>The Challenge</SectionLabel>
            <div className="text-mawj-text-secondary leading-relaxed whitespace-pre-line">
              {project.challenge}
            </div>
          </section>
        )}

        {/* Features */}
        {project.features && (
          <section className="mb-12">
            <SectionLabel>Features</SectionLabel>
            <div className="text-mawj-text-secondary leading-relaxed whitespace-pre-line">
              {project.features}
            </div>
          </section>
        )}

        {/* Journey */}
        {project.journey.length > 0 && (
          <section className="mb-12">
            <SectionLabel>Journey</SectionLabel>
            <div className="space-y-6">
              {project.journey.map((step, i) => (
                <div
                  key={i}
                  className="flex gap-4 items-start border-l-2 border-mawj-purple pl-6 py-2"
                >
                  <div>
                    <span className="font-mono text-xs text-mawj-purple">
                      Step {i + 1}
                    </span>
                    <h3 className="font-display font-semibold text-lg mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-mawj-text-secondary leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Impact */}
        {project.impact && (
          <section className="mb-12">
            <SectionLabel>Impact</SectionLabel>
            <div className="text-mawj-text-secondary leading-relaxed whitespace-pre-line">
              {project.impact}
            </div>
          </section>
        )}

        {/* Gallery */}
        {project.images && project.images.length > 0 && (
          <section className="mb-12">
            <SectionLabel>Gallery</SectionLabel>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.images.map((img, i) => (
                <div key={i} className="relative aspect-video rounded-xl overflow-hidden bg-mawj-dark-surface border border-mawj-dark-border">
                  <Image src={img} alt={`${project.title} screenshot ${i + 1}`} fill className="object-cover" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tech stack */}
        <section className="mb-12">
          <SectionLabel>Tech Stack</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {project.tech_stack.map((tech) => (
              <Badge key={tech} variant="purple">
                {tech}
              </Badge>
            ))}
          </div>
        </section>

        {/* Project link */}
        {project.project_link && (
          <div className="flex gap-4">
            <Button
              href={project.project_link}
              className="inline-flex items-center gap-2"
            >
              Visit Project &rarr;
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
