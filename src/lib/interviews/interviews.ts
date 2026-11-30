import fs from "node:fs";
import path from "node:path";
import { ResourceConstant } from "@/lib/resource-constant.mts";

/** One piece of material prepared for an interview, opened as a plain file. */
export type InterviewMaterial = {
  title: string;
  description: string;
  /** Its URL path, a file under `public/interview-history/<slug>/`. */
  file: string;
  icon: string;
};

/** The shape of one file in src/data/interviews. The slug comes from the filename. */
export type InterviewData = {
  company: string;
  role: string;
  level?: string;
  icon: string;
  /** The company's colour, drawn on its card. */
  accent: string;
  lastUpdated: string;
  summary: string;
  materials: InterviewMaterial[];
};

export type Interview = InterviewData & { slug: string };

const interviewsDir = path.join(process.cwd(), ResourceConstant.INTERVIEWS_DIR);

/**
 * Every .json file in src/data/interviews, newest first. Runs at build time
 * only — every route is prerendered — so it reads the directory fresh.
 */
export function getInterviews(): Interview[] {
  return fs
    .readdirSync(interviewsDir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const slug = path.basename(file, ".json");
      const raw = fs.readFileSync(path.join(interviewsDir, file), "utf8");

      try {
        return { slug, ...(JSON.parse(raw) as InterviewData) };
      } catch (error) {
        throw new Error(
          `${ResourceConstant.INTERVIEWS_DIR}/${file} is not valid JSON: ${(error as Error).message}`,
        );
      }
    })
    .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated) || a.slug.localeCompare(b.slug));
}

export function getInterview(slug: string): Interview | undefined {
  return getInterviews().find((interview) => interview.slug === slug);
}
