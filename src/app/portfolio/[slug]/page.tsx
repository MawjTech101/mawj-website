import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import type { Project } from "@/lib/types";

// Same data as portfolio listing — will be replaced with Supabase
import { getProjectBySlug, getAllProjects } from "@/lib/portfolio-data";

export async function generateStaticParams() {
  const projects = getAllProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  return {
    title: project.title,
    description: project.short_description,
    openGraph: {
      title: project.title,
      description: project.short_description,
      images: project.thumbnail ? [project.thumbnail] : [],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) notFound();

  return (
    <div className="py-24 px-6 md:px-12">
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
