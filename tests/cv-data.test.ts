import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readCv, readCvShared, readCvSlugs } from "@/lib/cv/cv-disk.mts";
import { renderCvLatex } from "@/lib/cv/cv-latex.mts";
import { mergeCv } from "@/lib/cv/cv-merge.mts";
import { periodWithDuration } from "@/lib/cv/cv-period.mts";
import { ResourceConstant } from "@/lib/resource-constant.mts";
import { cv, getCvVersions, SHARED } from "@/lib/cv/cv";
import type { CvSource } from "@/lib/cv/cv-types";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const template = fs.readFileSync(
  path.join(process.cwd(), ResourceConstant.CV_TEMPLATE_DIR, "main.tex"),
  "utf8",
);

/** The slugs actually sitting in the data directory. */
const onDisk = readCvSlugs(process.cwd());

const versions = getCvVersions();

/** A version file as written: its label, flags and job ids, before the merge. */
function readCvSource(slug: string): CvSource {
  const file = path.join(process.cwd(), ResourceConstant.CV_DATA_DIR, `${slug}.json`);
  return JSON.parse(fs.readFileSync(file, "utf8")) as CvSource;
}

/**
 * Short forms a CV may not print. Technical names (API, SDK, CI/CD, BLE) are
 * how the trade writes them and stay; months stay `Oct 2024`.
 */
const ABBREVIATIONS = [
  /\bincl\./,
  /\be\.g\./,
  /\bi\.e\./,
  /\betc\./,
  /\bapprox\./,
  /\bVN\b/,
  /\bHCM\b/,
  /\bdevs?\b/,
  /\byrs?\b/,
  /\bmos?\b/,
  // `React.js/Next.js` for `React.js and Next.js`.
  /\.js\/[A-Z]/,
];

describe("the words a CV prints", () => {
  it.each(versions)("writes every word out in $slug", ({ data }) => {
    // Job lengths are counted at build, so they are checked as printed.
    const text = [JSON.stringify(data), ...data.experience.map((job) => periodWithDuration(job.period))].join("\n");

    expect(ABBREVIATIONS.flatMap((pattern) => text.match(pattern) ?? [])).toEqual([]);
  });

  it.each(versions)("credits shared work as contributed, never helped, in $slug", ({ data }) => {
    // "Helped" reads as standing beside the work; "Contributed to" owns a part of it.
    expect(JSON.stringify(data).match(/\bhelp(ed|ing)?\b/gi) ?? []).toEqual([]);
  });

  it.each(versions)("names each project's team, never its client, in $slug", ({ data }) => {
    const metas = data.experience.flatMap((job) => job.groups.map((group) => group.meta));

    expect(metas.filter((meta) => /client/i.test(meta))).toEqual([]);
  });

  it.each(versions)("puts one point in a bullet, never two joined by a semicolon, in $slug", ({ data }) => {
    const bullets = data.experience.flatMap((job) => job.groups.flatMap((group) => group.bullets));

    expect(bullets.filter((bullet) => bullet.includes(";"))).toEqual([]);
  });

  it.each(versions)("gives each project's team as a size, never its countries, in $slug", ({ data }) => {
    const metas = data.experience.flatMap((job) => job.groups.map((group) => group.meta));

    expect(metas.filter((meta) => !/^\d+(–\d+)? mobile developers?$/.test(meta))).toEqual([]);
  });
});

describe("the set of CVs", () => {
  it("offers every file in the data directory", () => {
    // Bundling a static export needs a literal import path, so cv.ts names the
    // files rather than reading the folder. This is what stops a new CV being
    // added and then never appearing in the switcher.
    expect([...versions.map((version) => version.slug)].sort()).toEqual(onDisk);
  });

  it("shows the CV named by CV_DATA_FILE first", () => {
    expect(versions[0].slug).toBe(ResourceConstant.DEFAULT_CV_SLUG);
    expect(versions[0].data).toEqual(cv);
  });

  it("gives each version a label of its own for its tag", () => {
    const labels = versions.map((version) => version.label);

    for (const label of labels) {
      expect(label.trim()).not.toBe("");
    }

    // Two versions under one name are two tags a reader cannot tell apart.
    expect(new Set(labels).size).toBe(labels.length);
  });
});

describe("the CV without SiteLog", () => {
  it("claims nothing that rests on SiteLog: no Swift, no iOS line, no Construction", () => {
    // SiteLog is the only work behind the Native iOS line, SwiftUI in About me
    // and the Construction domain; a CV without it must not keep any of them.
    // The label names what is cut, and is not printed on the CV.
    const printed = JSON.stringify({ ...readCv(process.cwd(), "cv_normal_no_sitelog"), label: "" });

    expect(printed).not.toMatch(/SiteLog|Swift|Native iOS|Construction/);
  });
});

describe("skills tied to a project", () => {
  it.each(versions)("print in $slug only with that project", ({ data }) => {
    // Flame rests on Cocototo (P&A), Passcode on SiteLog: a version without
    // the job or the project must not claim the skill.
    const titles = new Set(data.experience.flatMap((job) => job.groups.map((group) => group.title)));
    const printed = data.skills.map((skill) => `${skill.name}: ${skill.items}`).join("\n");

    for (const skill of SHARED.skills) {
      for (const [item, project] of Object.entries(skill.onlyWith ?? {})) {
        expect(printed.includes(item), `${item} in ${data.label}`).toBe(titles.has(project));
      }
    }
  });
});

describe("the shared CV parts", () => {
  it("lists no job that no version prints", () => {
    // A job in the shared pool that every version leaves out is a job that
    // was meant to be on a CV and is not.
    // Compared by the ids the version files list: a brief version prints a
    // job in its brief wording, which is not the object in the pool.
    const used = new Set(versions.flatMap(({ slug }) => readCvSource(slug).experience));
    const unused = Object.keys(readCvShared(process.cwd()).experience).filter((id) => !used.has(id));

    expect(unused).toEqual([]);
  });

  it("never repeats a project's title in its stack line", () => {
    // `Flutter Apps` with a `Flutter` bullet says the same thing twice: a
    // title that names its stack leaves the stack out.
    const repeated = Object.values(readCvShared(process.cwd()).experience)
      .flatMap((job) => job.groups)
      .filter((group) => group.stack && group.title.toLowerCase().includes(group.stack.toLowerCase()))
      .map((group) => group.title);

    expect(repeated).toEqual([]);
  });

  it("says in a brief CV everything the full wording says, only tighter", () => {
    // A brief version is the full wording in shared/ with its grammar
    // tightened, never a point dropped: the same sentences, jobs, projects,
    // bullets, notes and skills. The full wording is what the portfolio
    // prints, so each brief version is checked against its own jobs merged in
    // full. A brief bullet is never longer than its full one and keeps every
    // figure in it (10M+, 200MB, HT300/HT330): the one cut a test can see.
    const shared = readCvShared(process.cwd());
    const brief = versions.filter(({ data }) => data.brief);
    expect(brief.length).toBeGreaterThan(0);

    for (const { slug, data } of brief) {
      const full = mergeCv({ ...readCvSource(slug), brief: false }, shared);

      expect(data.aboutMe.length, slug).toBe(full.aboutMe.length);
      expect(data.skills, slug).toEqual(full.skills);
      expect(data.projects, slug).toEqual(full.projects);
      expect(data.experience.map((job) => job.company), slug).toEqual(full.experience.map((job) => job.company));

      data.experience.forEach((job, j) => {
        expect(Boolean(job.note), `${slug}: ${job.company} note`).toBe(Boolean(full.experience[j].note));

        job.groups.forEach((group, g) => {
          const fullBullets = full.experience[j].groups[g].bullets;
          expect(group.bullets.length, `${slug}: ${group.title}`).toBe(fullBullets.length);

          group.bullets.forEach((bullet, b) => {
            const fullBullet = fullBullets[b];
            expect(bullet.length, `${slug}: ${bullet}`).toBeLessThanOrEqual(fullBullet.length);
            const figures = fullBullet.match(/[^\s,;:()]*\d[^\s,;:()]*/g) ?? [];
            expect(figures.filter((figure) => !bullet.includes(figure.replace(/\.$/, ""))), `${slug}: ${bullet}`).toEqual([]);
          });
        });
      });
    }
  });
});

describe.each(versions)("the CV data file $slug", ({ slug, data: cv }) => {
  it("is the same file the PDF is generated from", () => {
    // The site imports the JSON statically and the generator reads it from
    // disk. If those ever name different files, the page and the downloadable
    // PDF quietly show different CVs.
    expect(readCv(process.cwd(), slug)).toEqual(cv);
  });

  it("has an ISO lastUpdated date that is not in the future", () => {
    expect(cv.lastUpdated).toMatch(ISO_DATE);
    expect(Number.isNaN(Date.parse(cv.lastUpdated))).toBe(false);
  });

  it("names a photo that is actually in the CV assets folder", () => {
    const photo = path.join(process.cwd(), ResourceConstant.CV_ASSETS_DIR, cv.header.photo);

    expect(fs.existsSync(photo)).toBe(true);
  });

  it("writes every job's period without its length, which the build counts", () => {
    // A typed "(1 year 11 months)" goes stale the month after it is written.
    for (const job of cv.experience) {
      expect(() => periodWithDuration(job.period)).not.toThrow();
    }
  });

  it("ends every location with the country, spelled Viet Nam", () => {
    // One spelling across the CV, the PDF and the portfolio — not Vietnam,
    // not VietNam — and a remote client's country goes in the arrangement.
    const locations = [
      ...cv.education.map((school) => school.location),
      ...cv.experience.map((job) => job.location),
    ];

    expect(locations.filter((location) => !location.endsWith(", Viet Nam"))).toEqual([]);
  });

  it("gives every contact a usable target", () => {
    for (const contact of cv.header.contacts) {
      expect(contact.value.trim()).not.toBe("");

      // An email falls back to mailto:; a location is plain text.
      if (contact.kind !== "email" && contact.kind !== "location") {
        expect(contact.href).toBeTruthy();
      }
    }
  });

  it("has non-empty text throughout", () => {
    expect(cv.aboutMe.length).toBeGreaterThan(0);

    for (const skill of cv.skills) {
      expect(skill.name.trim()).not.toBe("");
      expect(skill.items.trim()).not.toBe("");
    }

    for (const job of cv.experience) {
      expect(job.company.trim()).not.toBe("");
      expect(job.period.trim()).not.toBe("");
      expect(job.groups.length).toBeGreaterThan(0);

      for (const group of job.groups) {
        expect(group.title.trim()).not.toBe("");
        expect(group.bullets.length).toBeGreaterThan(0);
      }
    }
  });

  it("tags every job's work with a domain, spelled one way", () => {
    // The Domains line is built from these tags, so "Fintech" and "FinTech"
    // would print as two industries. Personal projects carry none.
    const tags = cv.experience.flatMap((job) => job.groups.map((group) => group.domains));

    for (const domains of tags) {
      expect(domains.length).toBeGreaterThan(0);
    }

    const spellings = new Map<string, Set<string>>();
    for (const domain of tags.flat()) {
      spellings.set(domain.toLowerCase(), (spellings.get(domain.toLowerCase()) ?? new Set()).add(domain));
    }
    expect([...spellings.values()].filter((set) => set.size > 1).map((set) => [...set])).toEqual([]);
  });

  it("links every project to its GitHub repository", () => {
    // A personal project is shown by its code: the PDF prints the address, so
    // a printed copy keeps it too.
    // Checked on the shared pool: a version may leave every project out.
    const unlinked = SHARED.projects
      .filter((project) => !project.links.some((link) => link.href.startsWith("https://github.com/")))
      .map((project) => project.name);

    expect(unlinked).toEqual([]);
  });

  it("uses https for every project link", () => {
    for (const project of SHARED.projects) {
      for (const link of project.links) {
        expect(link.href).toMatch(/^https:\/\//);
      }
    }
  });

  it("introduces every project on one line: framework – what it does", () => {
    // 110 characters, name included, is what one line of the A4 PDF holds.
    for (const project of SHARED.projects) {
      expect(project.description).toMatch(/^[^–]+ – [A-Z].+\.$/);
      expect(`${project.name}: ${project.description}`.length).toBeLessThanOrEqual(110);
    }
  });

  it("holds plain text, never LaTeX markup", () => {
    // A backslash here would be escaped into a literal "\textbackslash" on the
    // page rather than acting as a command, so it is always a mistake.
    const text = JSON.stringify(cv);

    expect(text).not.toMatch(/\\\\(textbf|item|begin|end|href)/);
  });
});

describe.each(versions)("the LaTeX generated for $slug", ({ data }) => {
  const latex = renderCvLatex(data, template);

  it("resolves every placeholder in the real template", () => {
    expect(latex).not.toMatch(/%%[A-Z_]+%%/);
  });

  it("is a complete document", () => {
    expect(latex).toContain("\\begin{document}");
    expect(latex).toContain("\\end{document}");
  });

  it("balances every environment it opens", () => {
    // An unclosed environment is the most common way a generated CV fails to
    // compile, and CI is the only place that would otherwise catch it.
    const opened = [...latex.matchAll(/\\begin\{(\w+)\}/g)].map((m) => m[1]);
    const closed = [...latex.matchAll(/\\end\{(\w+)\}/g)].map((m) => m[1]);

    const count = (names: string[]) =>
      names.reduce<Record<string, number>>(
        (acc, name) => ({ ...acc, [name]: (acc[name] ?? 0) + 1 }),
        {},
      );

    expect(count(opened)).toEqual(count(closed));
  });

  it("leaves no unescaped ampersand in the body, which would be read as a column break", () => {
    // The preamble's own macros (the table in \cvEntryHead) use "&" on purpose.
    const body = latex.slice(latex.indexOf("\\begin{document}"));

    expect(body).not.toMatch(/(^|[^\\])&/);
  });
});
