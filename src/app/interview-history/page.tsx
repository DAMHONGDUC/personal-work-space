import type { Metadata } from "next";
import { HubCard } from "@/components/home/HubCard";
import { CardGrid } from "@/components/layout/CardGrid";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageIntro } from "@/components/layout/PageIntro";
import { site } from "@/lib/apps/apps";
import { formatDate } from "@/lib/format";
import { getInterviews, type Interview } from "@/lib/interviews/interviews";
import { routes } from "@/lib/routes/routes";

// Personal preparation notes: reachable by link, kept out of search results
// and the sitemap.
export const metadata: Metadata = {
  title: "Interview history",
  description: `The material ${site.publisher} prepared for each job interview.`,
  robots: { index: false },
};

/** Applied, interviewed (once known) and how much material, in one line. */
function interviewMeta(interview: Interview): string {
  const count = interview.materials.length;
  return [
    `Applied ${formatDate(interview.appliedOn)}`,
    interview.interviewedOn && `Interview ${formatDate(interview.interviewedOn)}`,
    `${count} ${count === 1 ? "material" : "materials"}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

export default function InterviewHistoryPage() {
  const interviews = getInterviews();

  return (
    <PageContainer>
      <PageIntro eyebrow={site.publisher} title="Interview history">
        Every job interview I prepared for, with the questions, the practice tests and the CV I
        sent, one card per company.
      </PageIntro>

      <CardGrid>
        {interviews.map((interview) => (
          <HubCard
            key={interview.slug}
            href={routes.interview(interview.slug)}
            icon={interview.icon}
            accent={interview.accent}
            title={`${interview.company} — ${interview.role}`}
            description={interview.summary}
            meta={interviewMeta(interview)}
          />
        ))}
      </CardGrid>
    </PageContainer>
  );
}
