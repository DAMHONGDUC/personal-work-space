import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ResourceConstant } from "@/lib/resource-constant.mts";
import { RESERVED_SLUGS } from "@/lib/routes/routes";
import { getInterview, getInterviews } from "./interviews";

const interviews = getInterviews();
const publicPrefix = ResourceConstant.INTERVIEWS_PUBLIC_DIR.replace(/^public/, "");

describe("getInterviews", () => {
  it("reads one interview per file, the slug from the filename", () => {
    const files = fs
      .readdirSync(path.join(process.cwd(), ResourceConstant.INTERVIEWS_DIR))
      .filter((file) => file.endsWith(".json"));

    expect(interviews.map((interview) => `${interview.slug}.json`).sort()).toEqual(files.sort());
    expect(getInterview("momo")?.company).toBe("MoMo");
  });

  it("lists the latest application first", () => {
    const dates = interviews.map((interview) => interview.appliedOn);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

describe.each(interviews.map((interview) => [interview.slug, interview] as const))(
  "interview %s",
  (slug, interview) => {
    it("uses a lower-case slug that no section claims", () => {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
      expect([...RESERVED_SLUGS] as string[]).not.toContain(slug);
    });

    it("dates the application, the interview and every material as ISO days", () => {
      const iso = /^\d{4}-\d{2}-\d{2}$/;
      expect(interview.appliedOn).toMatch(iso);
      if (interview.interviewedOn) expect(interview.interviewedOn).toMatch(iso);
      for (const material of interview.materials) expect(material.date).toMatch(iso);
    });

    it("is updated on its newest material's day", () => {
      const newest = [interview.appliedOn, ...interview.materials.map((m) => m.date)].sort().at(-1);
      expect(interview.lastUpdated).toBe(newest);
    });

    it("has an accent and at least one material", () => {
      expect(interview.accent).toMatch(/^#[0-9a-f]{6}$/i);
      expect(interview.materials.length).toBeGreaterThan(0);
    });

    it("keeps every material in its own folder, and the file exists", () => {
      // A static export has no server to notice a 404, so a missing file
      // would ship as a dead card.
      for (const material of interview.materials) {
        expect(material.file.startsWith(`${publicPrefix}/${slug}/`)).toBe(true);
        expect(fs.existsSync(path.join(process.cwd(), "public", material.file))).toBe(true);
      }
    });
  },
);
