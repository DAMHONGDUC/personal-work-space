/**
 * The site's type scale, as named Tailwind class strings.
 *
 * Headings, leads and captions were written out by hand in every component, and
 * the same role drifted: a page title here was a size larger than there. Each
 * role is named once here; a component combines one with its own layout
 * classes (`${AppTextStyles.CAPTION} mt-6`) but never restates the size, weight or
 * colour of a role that exists.
 *
 * Full class strings, never built by concatenation, so Tailwind can see them in
 * this file. Colour here is always a palette name (`text-muted`), never a hex.
 */
export class AppTextStyles {
  // Headings, largest first.

  /** The portfolio's name: the one display-size line on the site. */
  static readonly DISPLAY = "text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl";
  /** The h1 of a page that opens with a PageIntro. */
  static readonly PAGE_TITLE = "text-4xl font-semibold tracking-tight sm:text-5xl";
  /** The h1 inside a hero: a guide or a privacy policy. */
  static readonly HERO_TITLE = "text-3xl font-semibold tracking-tight sm:text-[2.5rem] sm:leading-[1.15]";
  /** A portfolio section heading. */
  static readonly SECTION_TITLE = "text-3xl font-semibold tracking-tight sm:text-4xl";
  /** The h1 of a reference tool's one-line header. */
  static readonly COMPACT_TITLE = "text-2xl font-semibold tracking-tight";
  /** A large card's title, e.g. a guide in the index. */
  static readonly CARD_TITLE = "text-xl font-semibold tracking-tight sm:text-2xl";
  /** A small card's title, e.g. a hub card or a job. */
  static readonly CARD_TITLE_SM = "text-lg font-semibold tracking-tight sm:text-xl";

  // Running text.

  /** The paragraph under a page title. */
  static readonly LEAD = "text-lg leading-8 text-muted sm:text-xl sm:leading-9";
  /** Body copy in a secondary voice. */
  static readonly BODY = "text-[1.0625rem] leading-7 text-muted sm:text-lg sm:leading-8";
  /** A card's description. */
  static readonly BODY_SM = "text-[0.9375rem] leading-6 text-muted sm:text-base sm:leading-7";
  /** A short secondary line: a count, a hint, a nav link. */
  static readonly SMALL = "text-[0.9375rem] text-muted";
  /** Metadata: dates, counts, the footer line of a card. */
  static readonly CAPTION = "text-[0.8125rem] text-muted";

  // Labels.

  /** The uppercase label above a group: "Jump to a section", a shelf name. */
  static readonly EYEBROW = "text-[0.8125rem] font-medium uppercase tracking-wider text-muted";
  /** The same label, highlighted: a heading inside a sidebar panel ("Base docs", "On this page"). */
  static readonly EYEBROW_STRONG = "text-[0.8125rem] font-bold uppercase tracking-wider text-foreground";
  /** A code-like label: an error code, a project's index number. */
  static readonly MONO_LABEL = "font-mono text-sm text-muted";

  // Static members only: the class is a namespace, and there is nothing to construct.
  private constructor() {}
}
