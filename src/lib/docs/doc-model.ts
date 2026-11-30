/**
 * The shape of a guide, in one language.
 *
 * A guide is two files — `<slug>_en.json` and `<slug>_vi.json` — each a whole
 * guide on its own, so nothing here knows about translation. What keeps the two
 * in step is `tests/doc-data.test.ts`, which fails if they stop matching
 * structurally.
 *
 * Kept apart from the loader in `docs.ts` because the guide pages render in a
 * client component to switch language without a navigation — importing anything
 * that touches `node:fs` from there fails the build.
 */

/** Every language a guide is written in. Both are required, never a fallback. */
export const LANGUAGES = ["en", "vi"] as const;

export type Lang = (typeof LANGUAGES)[number];

export const LANGUAGE_LABELS: Record<Lang, string> = {
  en: "English",
  vi: "Tiếng Việt",
};

/**
 * The shelves the guide index is sorted onto, in the order they are shown.
 *
 * A guide sits on exactly one. The id is data and the same in both language
 * files — the test compares it with the rest of the skeleton — and the label is
 * looked up here, so a topic is renamed once rather than in every guide.
 *
 * Grouped by what a reader comes for — a framework, a platform, the full-stack
 * path, interview prep, security, tooling — rather than one shelf per tool; the
 * search narrows further by any name a guide mentions.
 */
export const DOC_TOPICS = [
  "sitelog",
  "react-native",
  "flutter",
  "ios",
  "android",
  "fullstack",
  "interview",
  "mobile-security",
  "git-tools",
] as const;

export type DocTopic = (typeof DOC_TOPICS)[number];

export const TOPIC_LABELS: Record<DocTopic, Record<Lang, string>> = {
  sitelog: { en: "SiteLog", vi: "SiteLog" },
  "react-native": { en: "React Native", vi: "React Native" },
  flutter: { en: "Flutter", vi: "Flutter" },
  ios: { en: "iOS", vi: "iOS" },
  android: { en: "Android", vi: "Android" },
  fullstack: { en: "FullStack", vi: "FullStack" },
  interview: { en: "Interview", vi: "Phỏng vấn" },
  "mobile-security": { en: "Mobile Security", vi: "Bảo mật mobile" },
  "git-tools": { en: "Git & Tools", vi: "Git & công cụ" },
};

/** The block types a guide is built from. */
export type Block =
  /** A sub-heading inside a section, for the "one way / the other way" splits. */
  | { type: "heading"; text: string }
  | { type: "text"; body: string[] }
  | { type: "list"; items: string[] }
  /** Same data as a list, drawn with boxes because the reader ticks it off. */
  | { type: "checklist"; items: string[] }
  /** An ordered list, for steps that only work in the given order. */
  | { type: "steps"; items: string[] }
  /**
   * A command sample. The commands are identical in both languages — anything
   * that needs explaining goes in the caption instead of a comment, so the code
   * stays copy-pasteable and the prose stays translated.
   */
  | {
      type: "code";
      language: string;
      caption?: string;
      code: string[];
      /** The code coloured as HTML, added when the page is built; never in the JSON. */
      highlighted?: string;
    }
  | { type: "table"; columns: string[]; rows: string[][] }
  | { type: "note"; tone: "info" | "warning"; body: string[] }
  /**
   * Things to open elsewhere: a course, a playlist. The URL is the same in
   * every language, like a command; the label and source are written per
   * language.
   */
  | { type: "links"; items: LinkItem[] }
  /**
   * Markdown from another repo, rendered to HTML when it was synced
   * (`npm run docs:sync`). `text` is the same content without markup, for the
   * search; the HTML is only ever drawn.
   */
  | { type: "html"; html: string; text: string }
  /**
   * A diagram, described as data rather than markup: stages run top to bottom
   * with an arrow between them, and the boxes within one stage sit side by side.
   * One box per stage draws a pipeline; several boxes feeding one draws a join.
   */
  | {
      type: "flow";
      caption?: string;
      stages: { items: FlowItem[] }[];
    };

/** One link in a `links` block. */
export type LinkItem = {
  label: string;
  /** Who made it, e.g. the channel a playlist is on. */
  source: string;
  url: string;
};

/**
 * One box in a diagram, written at three depths of the same step.
 *
 * `label` names it and `detail` says what happens in one phrase — both are on
 * the box itself, which is all a reader skimming the diagram gets. `explain` is
 * the long answer, and it opens in a dialog when the box is clicked: the step
 * finally gets the paragraphs it deserves without the diagram growing into a
 * wall of text.
 *
 * All three are required. A box the reader can click has to have something
 * waiting behind it, so there is no such thing as a box that only names a step.
 */
export type FlowItem = {
  label: string;
  detail: string;
  /**
   * The long version, in points rather than paragraphs — the same rule the rest
   * of a guide follows, because a dialog is read standing at a machine too.
   */
  explain: string[];
};

/** Named shortcuts for the block types that have a renderer of their own. */
export type CodeBlock = Extract<Block, { type: "code" }>;
export type TableBlock = Extract<Block, { type: "table" }>;
export type NoteBlock = Extract<Block, { type: "note" }>;
export type FlowBlock = Extract<Block, { type: "flow" }>;
export type LinksBlock = Extract<Block, { type: "links" }>;
export type HtmlBlock = Extract<Block, { type: "html" }>;

export type DocSection = {
  /**
   * Anchor id. The same in both languages, so switching language keeps the
   * reader where they were.
   */
  id: string;
  title: string;
  /** One line under the heading, also used as the blurb in the index. */
  summary?: string;
  blocks: Block[];
};

/** The shape of one file in src/data/docs. */
export type DocData = {
  title: string;
  tagline: string;
  icon: string;
  /** The shelf the index puts it on. Language-independent, like a section id. */
  topic: DocTopic;
  /**
   * The language a reader who has never picked one sees. Optional: guides open
   * in English unless they say otherwise; a stored choice always wins.
   */
  defaultLang?: Lang;
  /**
   * Set when the guide is one page of a series read in order. Part 0 is the
   * series' overview and names it; the rest follow by number.
   */
  series?: DocSeriesRef;
  /**
   * Set on a series' hub page: one card per panel, drawn in place of the
   * sections. The hub is the panels' parent and sits in none of them. Each card's section holds its description for the index and the
   * search.
   */
  hub?: HubCard[];
  /**
   * The languages the guide is written in, when it is not every language. A
   * synced guide is English only: the switch is hidden and every language's
   * slot holds the same document.
   */
  languages?: Lang[];
  /**
   * false when the section titles carry their own numbers, as synced Markdown
   * does ("0. Entry point"), so the page does not number them a second time.
   */
  numbered?: boolean;
  /** Product names, left untranslated. */
  tags: string[];
  readingTime: string;
  effectiveDate: string;
  lastUpdated: string;
  intro: string[];
  sections: DocSection[];
};

/** Which series a guide belongs to, and where in it. Same in both languages. */
export type DocSeriesRef = {
  id: string;
  part: number;
  /** The series' name, when part 0 is not an overview whose title can name it. */
  name?: string;
  /** The block of the series navigation this page sits in, e.g. "Base docs". */
  panel?: string;
  /** A heading the series navigation groups this page under, e.g. "Build guide". */
  group?: string;
  /** This page is its group's overview: the navigation shows it as the group's heading. */
  opensGroup?: boolean;
};

/** One card of a series' hub page: a panel, and what it holds. */
export type HubCard = {
  /** The panel's name, as the series' pages carry it. */
  panel: string;
  icon: string;
  description: string;
};

/** One page of a series as its navigation needs it: every language's title. */
export type SeriesPage = {
  slug: string;
  part: number;
  title: Record<Lang, string>;
  /** Copied from the series ref, so the navigation can name the series. */
  seriesName?: string;
  /** Copied from the series ref, so the navigation can split and group the pages. */
  panel?: string;
  group?: string;
  opensGroup?: boolean;
  /** The page's first section, where a link from the series list lands. */
  firstSection?: string;
  /** The series' hub: the parent of every panel, so in none of them. */
  hub?: boolean;
};

/** One guide in one language. The slug comes from the filename. */
export type Doc = DocData & { slug: string };

/**
 * Every language's version of one guide.
 *
 * The page ships all of them and picks one in the browser, so switching is a
 * re-render with nothing left to fetch.
 */
export type DocBundle = {
  slug: string;
  versions: Record<Lang, Doc>;
};
