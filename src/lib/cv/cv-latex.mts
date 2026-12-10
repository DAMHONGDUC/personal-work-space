import type {
  Contact,
  Cv,
  Education,
  Experience,
  ExperienceGroup,
  Project,
  Skill,
} from "./cv-types";
import { periodWithDuration } from "./cv-period.mts";

/**
 * Turns cv.json into the body of a LaTeX document.
 *
 * This file is deliberately free of `fs` and of JSON imports so it stays a pure
 * function: the build script supplies the data and the template, and the tests
 * supply their own. It runs under bare Node (type stripping), so every value
 * import elsewhere in the chain needs an explicit .ts extension.
 */

/** Characters that mean something to TeX and have to be neutralised. */
const SPECIALS: Record<string, string> = {
  "\\": "\\textbackslash{}",
  "&": "\\&",
  "%": "\\%",
  $: "\\$",
  "#": "\\#",
  _: "\\_",
  "{": "\\{",
  "}": "\\}",
  "~": "\\textasciitilde{}",
  "^": "\\textasciicircum{}",
};

/** Unicode the JSON is written with, mapped to its LaTeX spelling. */
const TYPOGRAPHY: [RegExp, string][] = [
  [/—/g, "---"],
  [/–/g, "--"],
  [/·/g, "$\\cdot$"],
];

/**
 * Escapes plain text for use in a LaTeX document.
 *
 * Escaping is a single pass: the replacements themselves contain "\", "{" and
 * "}", so a second pass over the result would escape those and turn
 * "\textbackslash{}" into visible braces.
 *
 * Typography runs afterwards so the "$" it introduces is not escaped; none of
 * the characters it matches are TeX specials, so the two passes cannot
 * interfere.
 */
export function tex(text: string): string {
  let out = text.replace(/[\\&%$#_{}~^]/g, (char) => SPECIALS[char]);

  for (const [pattern, replacement] of TYPOGRAPHY) {
    out = out.replace(pattern, replacement);
  }

  return out;
}

/**
 * A URL for the argument of \href, which is read almost verbatim by hyperref —
 * so "_" and "&" must stay as they are, and only "%" and "#" need escaping.
 * Anything else would land in the link target itself.
 */
export function texUrl(url: string): string {
  return url.replace(/([%#])/g, "\\$1");
}

function link(href: string, label: string): string {
  return `\\hrefWithoutArrow{${texUrl(href)}}{${tex(label)}}`;
}

/**
 * A company or school name, always in the contacts' blue: a link when the data
 * gives it a website, the same colour without one.
 */
function linked(label: string, href: string | undefined): string {
  return href
    ? `\\cvNameLink{${texUrl(href)}}{${tex(label)}}`
    : `\\cvNameHighlight{${tex(label)}}`;
}

/** The fontawesome5 mark in front of a contact: what it is, at a glance. */
function contactIcon(contact: Contact): string {
  switch (contact.kind) {
    case "email":
      return "\\faEnvelope";
    case "phone":
      return "\\faPhone";
    case "location":
      return "\\faMapMarker*";
    case "link":
      if (/linkedin\.com/i.test(contact.href ?? contact.value)) return "\\faLinkedin";
      if (/github\.com/i.test(contact.href ?? contact.value)) return "\\faGithub";
      return "\\faLink";
  }
}

function contactLine(contact: Contact): string {
  const href =
    contact.kind === "email" ? (contact.href ?? `mailto:${contact.value}`) : contact.href;

  // A contact with no target is still worth showing, just not as a link.
  const text = href ? link(href, contact.value) : tex(contact.value);

  return `\\mbox{\\cvIcon{${contactIcon(contact)}}${text}}`;
}

/** Contacts stack in two equal columns, filling the left one first. */
function contactColumn(contacts: Contact[]): string {
  return contacts.map(contactLine).join("\\\\[-4pt]\n            ");
}

function renderHeader(cv: Cv): string {
  const { name, photo, contacts } = cv.header;
  const half = Math.ceil(contacts.length / 2);

  return `\\begin{header}
    \\begin{minipage}[c]{0.75\\textwidth}
        \\cvName{${tex(name)}}
        \\normalsize
        \\vspace{2pt}
        \\begin{minipage}[t]{0.5\\linewidth}
            \\raggedright
            ${contactColumn(contacts.slice(0, half))}
        \\end{minipage}%
        \\begin{minipage}[t]{0.5\\linewidth}
            \\raggedright
            ${contactColumn(contacts.slice(half))}
        \\end{minipage}
    \\end{minipage}%
    \\hfill
    \\begin{minipage}[c]{0.2\\textwidth}
        \\raggedleft
        \\begin{tikzpicture}
            \\clip (0,0) circle (1.6cm);
            \\node at (0,0) {\\includegraphics[width=3.2cm]{${photo}}};
        \\end{tikzpicture}
    \\end{minipage}
\\end{header}`;
}

/** The \begin{highlights} bullet list used throughout the document. */
function highlights(items: string[], indent: string, separator = "\n"): string {
  const body = items.map((item) => `${indent}    \\item ${item}`).join(separator);

  return `${indent}\\begin{highlights}\n${body}\n${indent}\\end{highlights}`;
}

function renderAboutMe(cv: Cv): string {
  return `\\begin{onecolentry}
${highlights(cv.aboutMe.map(tex), "    ")}
\\end{onecolentry}`;
}

function renderEducation(entry: Education): string {
  return `\\cvEntryHead{\\cvRole{${linked(entry.institution, entry.url)}} -- ${tex(entry.location)}}{\\cvDate{${tex(entry.period)}}}
\\vspace{1.5mm}
${tex(entry.degree)}
\\vspace{0.05cm}`;
}

function renderSkills(skills: Skill[]): string {
  const items = skills.map((skill) => `\\textbf{${tex(skill.name)}:} ${tex(skill.items)}`);

  // A blank line between items matches the spacing of the hand-written source.
  return `\\begin{onecolentry}
${highlights(items, "    ", "\n        \n")}
\\end{onecolentry}`;
}

/** About how many characters of body text fit on one line of the PDF. */
const LINE_CHARS = 100;

/**
 * The lines a project must find on a page before it starts there: all of
 * them for a short one (up to 7), else enough for its heading, stack and
 * first bullet.
 */
function groupKeepLines(points: string[]): number {
  const lines = 1 + points.reduce((sum, point) => sum + Math.ceil(point.length / LINE_CHARS), 0);

  return lines <= 7 ? lines : 4;
}

/**
 * Project heading — the title, then its team and client — with the stack as
 * its first bullet, followed by the achievements.
 */
function renderGroup(group: ExperienceGroup): string {
  const points = group.stack ? [group.stack, ...group.bullets] : group.bullets;
  const inner = highlights(points.map(tex), "        ");

  // A short project moves to the next page whole rather than leave a bullet
  // behind; a long one needs only its heading, stack and first bullet together.
  return `        \\needspace{${groupKeepLines(points)}\\baselineskip}
        \\item \\cvRole{${tex(group.title)}} ${tex(`· ${group.meta}`)}
${inner}`;
}

/**
 * Vertical gaps inside Experience. A brief CV tightens them, so the same jobs
 * take fewer lines.
 */
function gaps(brief: boolean) {
  return brief
    ? { afterCompany: "1.5mm", betweenGroups: "1mm", afterRule: "1.5mm" }
    : { afterCompany: "2mm", betweenGroups: "1.5mm", afterRule: "1.5mm" };
}

/**
 * The word marking freelance work, set apart in a job's heading so a reader
 * looking for it sees it at once. Only the word: the rest reads as usual.
 */
const FREELANCE = /\bfreelanc\w*/i;

function renderExperience(entry: Experience, brief: boolean): string {
  const arrangement = tex(entry.arrangement).replace(
    FREELANCE,
    (word) => `\\cvHighlight{${word}}`,
  );
  const heading = [tex(entry.role), arrangement, tex(entry.location)].join(" -- ");

  const blocks = entry.groups.map(renderGroup);

  if (entry.note) {
    // Body size, so the only thing setting it apart from a bullet is the weight
    // of its lead-in — every line of content reads at one size.
    blocks.push(
      `        \\item \\textbf{${tex(entry.note.label)}} ${tex(entry.note.text)}`,
    );
  }

  const gap = gaps(brief);

  // Two lines: the company with its dates, then the role, arrangement and
  // place under it, so neither wraps. They move to the next page with the
  // first group rather than sit alone at the foot of one.
  return `\\needspace{6\\baselineskip}
\\cvEntryHead{\\cvCompany{${linked(entry.company, entry.url)}}}{\\cvDate{${tex(periodWithDuration(entry.period))}}}
\\cvJobRole{${heading}}
\\vspace{${gap.afterCompany}}
\\begin{onecolentry}
    \\begin{highlights}
${blocks.join(`\n\n        \\vspace{${gap.betweenGroups}}\n\n`)}
    \\end{highlights}
\\end{onecolentry}`;
}

/** Jobs, newest first and unnumbered, separated by a full-width rule. */
function renderExperiences(entries: Experience[], brief: boolean): string {
  return entries
    .map((entry) => renderExperience(entry, brief))
    .join(`\n\n\\noindent\\rule{\\linewidth}{0.5pt}\\par\n\\vspace{${gaps(brief).afterRule}}\n\n`);
}

function renderProject(project: Project): string {
  // A project name sits at the same level as a role inside a job, and its
  // description is content, so only the name takes the heading size.
  const heading = `    \\item \\cvRole{${tex(project.name)}}: ${tex(project.description)}`;

  if (project.links.length === 0) {
    return heading;
  }

  const links = project.links
    .map((entry) => `        \\item \\href{${texUrl(entry.href)}}{${tex(entry.label)}}`)
    .join("\n");

  return `${heading}
    \\begin{itemize}
${links}
    \\end{itemize}`;
}

/** The section with its heading, or nothing: an empty list will not compile. */
function renderProjects(projects: Project[]): string {
  if (projects.length === 0) {
    return "";
  }

  return `\\section{Personal Projects}
\\begin{highlights}
${projects.map(renderProject).join("\n")}
\\end{highlights}`;
}

/** Placeholder in cv/template/main.tex → the LaTeX that replaces it. */
function sections(cv: Cv): Record<string, string> {
  return {
    HEADER: renderHeader(cv),
    ABOUT_ME: renderAboutMe(cv),
    EDUCATION: cv.education.map(renderEducation).join("\n\\vspace{3mm}\n"),
    SKILLS: renderSkills(cv.skills),
    EXPERIENCE: renderExperiences(cv.experience, cv.brief),
    PROJECTS: renderProjects(cv.projects),
  };
}

/**
 * Fills every %%PLACEHOLDER%% in the template with its rendered section.
 *
 * Throws if the template still holds a placeholder afterwards, so a renamed
 * section fails the build rather than shipping a CV with a literal
 * "%%SKILLS%%" printed in it.
 */
export function renderCvLatex(cv: Cv, template: string): string {
  let out = template;

  for (const [name, latex] of Object.entries(sections(cv))) {
    out = out.replaceAll(`%%${name}%%`, () => latex);
  }

  const unresolved = out.match(/%%[A-Z_]+%%/g);
  if (unresolved) {
    throw new Error(
      `cv/template/main.tex has placeholders nothing fills: ${[...new Set(unresolved)].join(", ")}`,
    );
  }

  return out;
}
