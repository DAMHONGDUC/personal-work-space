import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HubCard } from "@/components/home/HubCard";
import { BreadcrumbLink } from "@/components/layout/BreadcrumbLink";
import { CardGrid } from "@/components/layout/CardGrid";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageIntro } from "@/components/layout/PageIntro";
import { formatDate } from "@/lib/format";
import { getInterview, getInterviews } from "@/lib/interviews/interviews";
import { routes } from "@/lib/routes/routes";

export const dynamicParams = false;

export function generateStaticParams() {
  return getInterviews().map((interview) => ({ slug: interview.slug }));
}

export async function generateMetadata(
  props: PageProps<"/interview-history/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const interview = getInterview(slug);

  return {
    title: interview ? `${interview.company} interview` : "Not found",
    description: interview?.summary,
    robots: { index: false },
  };
}

/** What a material's file is, read from its extension. */
function fileKind(file: string): string {
  if (file.endsWith(".pdf")) return "PDF";
  if (file.endsWith(".html")) return "Interactive page";
  return "File";
}

export default async function InterviewPage(props: PageProps<"/interview-history/[slug]">) {
  const { slug } = await props.params;
  const interview = getInterview(slug);

  if (!interview) {
    notFound();
  }

  const facts = [
    interview.level && `Level ${interview.level}`,
    `Applied ${formatDate(interview.appliedOn)}`,
    interview.interviewedOn && `Interview ${formatDate(interview.interviewedOn)}`,
    `Updated ${formatDate(interview.lastUpdated)}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <PageContainer>
      <PageIntro
        eyebrow={
          <>
            <BreadcrumbLink href={routes.interviews}>Interview history</BreadcrumbLink>
            {interview.company}
          </>
        }
        title={`${interview.company} — ${interview.role}`}
      >
        {interview.summary} {facts}.
      </PageIntro>

      <CardGrid>
        {interview.materials.map((material) => (
          <HubCard
            key={material.file}
            href={material.file}
            file
            icon={material.icon}
            accent={interview.accent}
            title={material.title}
            description={material.description}
            meta={`${fileKind(material.file)} · ${formatDate(material.date)}`}
          />
        ))}
      </CardGrid>
    </PageContainer>
  );
}
