/**
 * Every URL this site owns, in one place.
 *
 * The site is split into top-level sections — `/apps` for the published apps,
 * `/docs` for the written guides, `/effects` for the video-editing library and
 * `/personal` for everything about the publisher and `/interview-history` for
 * the material prepared for each job interview — so moving any one of them is
 * a single edit here plus the matching folder under `src/app`.
 *
 * Paths carry no trailing slash; `trailingSlash: true` in next.config.ts adds it
 * on navigation. The few places that build an absolute URL by hand (sitemap,
 * canonical tags) append the slash themselves.
 */
export const routes = {
  home: "/",
  /** The app directory: search plus one card per app. */
  apps: "/apps",
  /** An app's own space. Today it only holds the policy, so it forwards there. */
  app: (slug: string) => `/apps/${slug}`,
  /** One app's privacy policy. */
  privacyPolicy: (slug: string) => `/apps/${slug}/privacy_policy`,
  /** The guide index: one card per doc, with its sections listed on it. */
  docs: "/docs",
  /** One guide, with its sections navigable from a table of contents. */
  doc: (slug: string) => `/docs/${slug}`,
  /** The effects library: categories, and a search over every file. */
  effects: "/effects",
  /** One category, its packs listed in turn with a preview for every file. */
  effectCategory: (id: string) => `/effects/${id}`,
  /** The publisher's introduction: skills, experience, projects. Public. */
  portfolio: "/personal/portfolio",
  /** The CV: every version, readable online and downloadable. */
  cv: "/personal/cv",
  /** Every job interview prepared for: one card per company. */
  interviews: "/interview-history",
  /** One interview: the material prepared for it, each piece opened as a file. */
  interview: (slug: string) => `/interview-history/${slug}`,
} as const;

/**
 * Whether a path is one guide's page (`/docs/<slug>`), not the guide index:
 * those pages get the detail header, without the publisher's name.
 */
export function isDocPage(path: string): boolean {
  const prefix = `${routes.docs}/`;
  return path.startsWith(prefix) && path.slice(prefix.length).replace(/\/$/, "") !== "";
}

/**
 * The query parameters the guide index keeps its filters in, so a reload or a
 * shared link opens on the same view: `/docs/?topic=ios&q=auth&lang=vi`.
 */
export const DOCS_QUERY = { topic: "topic", search: "q", lang: "lang" } as const;

/** The app directory's search: `/apps/?q=timer`. */
export const APPS_QUERY = { search: "q" } as const;

/**
 * The effects library's search and kind filter, on the front page and on each
 * category alike: `/effects/?q=whoosh&kind=audio`.
 */
export const EFFECTS_QUERY = { search: "q", kind: "kind" } as const;

/**
 * The CV page's tab and the CV version shown in the first one:
 * `/personal/cv/?tab=upwork`, `/personal/cv/?version=cv_with_freelancer`.
 * The defaults (the CV tab, the first version) leave the address bare.
 */
export const CV_QUERY = { tab: "tab", version: "version" } as const;

/**
 * Slugs an app file may not use, because a static segment of the same name
 * already answers that URL and would shadow the app.
 */
export const RESERVED_SLUGS = ["apps", "docs", "effects", "personal", "interview-history"] as const;

/**
 * Prefix for plain `<a href>` and `<meta http-equiv="refresh">` targets.
 * `next/link` applies the base path itself; raw markup does not.
 */
export function withBasePath(path: string): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
