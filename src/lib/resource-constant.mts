/**
 * Every path this project reads content from or writes build output to.
 *
 * The paths were spread across the loaders, the build scripts and the tests,
 * which is how a data file gets renamed in one place and missed in another.
 * They are declared once here instead.
 *
 * Two rules keep this file importable from everywhere it is needed:
 *
 * - **Repo-relative strings, no imports.** The commands all run from the repo
 *   root, so callers join with `process.cwd()` themselves. Importing `node:path`
 *   here would make the file unusable from anything bundled for the browser.
 * - **`.mts`.** The CV build scripts are plain Node with no `@/` alias, and
 *   they import this by relative path with its extension.
 */
export class ResourceConstant {
  /** One JSON file per app; the loader reads the whole directory. */
  static readonly APPS_DIR = "src/data/apps";

  /**
   * Guides, as `<lang>/<slug>_<lang>.json` — one folder per language, the same
   * slugs under each, and the language repeated in the filename so an editor
   * tab shows it. The loader reads the folders rather than a list.
   */
  static readonly DOCS_DIR = "src/data/docs";

  /**
   * Guides converted from Markdown kept in another repo, one JSON file per
   * page, English only. Written by `npm run docs:sync` and never edited by hand:
   * the Markdown is the source, and the next sync overwrites any edit here.
   */
  static readonly SYNCED_DOCS_DIR = "src/data/synced-docs";

  /** Which repos and folders `npm run docs:sync` converts, and how each series is named. */
  static readonly SYNCED_DOCS_CONFIG = "src/data/synced-docs.json";

  /**
   * Images the synced guides show, copied out of the other repo next to the
   * site's static files. The folder name is also the URL path under the site.
   */
  static readonly SYNCED_DOCS_ASSETS_DIR = "public/synced-docs";

  /**
   * One JSON file per pack — a top-level folder of the shared Drive — listing
   * its files. Written by `npm run effects:sync`; the name and category in each
   * are hand-edited and survive a sync.
   */
  static readonly EFFECTS_DIR = "src/data/effects";

  /** The Drive folder the packs are read from, and the categories they sort into. */
  static readonly EFFECT_LIBRARY_FILE = "src/data/effect-library.json";

  /**
   * One JSON file per job interview; the filename is its slug. The loader
   * reads the whole directory.
   */
  static readonly INTERVIEWS_DIR = "src/data/interviews";

  /**
   * The material each interview links to — question banks, practice tests, the
   * CV sent — one folder per interview, served as plain files. A material's
   * `file` in the JSON is its URL path, this folder minus `public`.
   */
  static readonly INTERVIEWS_PUBLIC_DIR = "public/interview-history";

  /** Publisher details and the privacy-policy sections every app shares. */
  static readonly SITE_FILE = "src/data/site.json";

  /**
   * The portfolio page: introduction, skills, experience, projects. One file,
   * imported statically by `src/lib/portfolio/portfolio.ts`.
   */
  static readonly PORTFOLIO_FILE = "src/data/portfolio.json";

  /**
   * Every CV, one JSON file per version, each cut for a different reader. The
   * build compiles all of them and the CV page offers them in a switcher, so
   * adding a file here adds an entry to the dropdown.
   *
   * A filename is the version's slug, and so is its URL under public/cv.
   */
  static readonly CV_DATA_DIR = "src/data/cv";

  /**
   * What every version has in common — header, about me, education, skills,
   * projects and the pool of jobs — one JSON file each. Merged into each
   * version before anything renders; a subfolder, so it is never mistaken for
   * a version.
   */
  static readonly CV_SHARED_DIR = "src/data/cv/shared";

  /**
   * The portfolio's own version, in the same format as a CV file: which jobs
   * it shows, merged with the shared parts. A subfolder, so it is never
   * offered as a CV.
   */
  static readonly PORTFOLIO_CV_FILE = "src/data/cv/portfolio/portfolio.json";

  /**
   * The cover letter offered for copying under the CV. A subfolder, so it is
   * never offered as a CV; its years and signature come from the default CV.
   */
  static readonly CV_COVER_LETTER_FILE = "src/data/cv/cover-letter/cover-letter.json";

  /**
   * What the Upwork profile says, field by field, offered for copying under
   * the CV. A subfolder, so it is never offered as a CV; its overview is its
   * own pitch and its education is the CV's.
   */
  static readonly CV_UPWORK_FILE = "src/data/cv/upwork/upwork.json";

  /**
   * The Upwork profile's video introduction, rendered by `npm run video:upwork`
   * from the Remotion film in UPWORK_INTRO_SOURCE_DIR. Committed, since a
   * render needs Chrome and minutes; `render.sh` writes this same path.
   */
  static readonly UPWORK_INTRO_VIDEO = "public/personal/upwork/duc-upwork-intro-1920x1080.mp4";

  /** The video's YouTube thumbnail, rendered beside it by the same script. */
  static readonly UPWORK_INTRO_THUMBNAIL = "public/personal/upwork/duc-upwork-intro-youtube-thumbnail-1280x720.png";

  /** The intro film's source: scenes, music synthesiser and render script, with its own dependencies. */
  static readonly UPWORK_INTRO_SOURCE_DIR = "video/upwork-intro";

  /**
   * Each project's points, cover and demo video, shared by the Upwork tab and the
   * portfolio. Keyed by the CV's project name, else the Upwork title.
   */
  static readonly PROJECT_DETAILS_FILE = "src/data/project-details.json";

  /**
   * The CV shown first, and the one served at the legacy /cv.pdf. Other files
   * beside it are equally valid CVs — this constant only decides which one a
   * visitor lands on and which one an old link resolves to.
   */
  static readonly CV_DATA_FILE = "src/data/cv/cv_normal.json";

  /** `cv_normal.json` -> `cv_normal`, the slug a version is addressed by everywhere. */
  static cvSlug(file: string): string {
    return file.replace(/^.*\//, "").replace(/\.json$/, "");
  }

  /** The default version's slug, for picking it out of the built set. */
  static readonly DEFAULT_CV_SLUG = ResourceConstant.cvSlug(
    ResourceConstant.CV_DATA_FILE,
  );

  /** The LaTeX the CV is rendered into. Hand-edited; never generated. */
  static readonly CV_TEMPLATE_DIR = "cv/template";

  /**
   * Images the CV embeds, such as the photo named in the CV data, copied into
   * the LaTeX build for the PDF. It sits in public/personal beside the
   * portfolio's own portrait, which is a different file.
   */
  static readonly CV_ASSETS_DIR = "public/personal";

  /** Generated LaTeX and the PDF LaTeX produces, one folder per CV. Not in git. */
  static readonly CV_BUILD_DIR = "cv/build";

  /** Where one CV's generated main.tex and main.pdf live. */
  static cvBuildDir(slug: string): string {
    return `${ResourceConstant.CV_BUILD_DIR}/${slug}`;
  }

  /** Served at the site root, so a URL is a path here minus this prefix. */
  static readonly PUBLIC_DIR = "public";

  /**
   * The default CV, at the address the app store listings and any existing
   * link already point at. A copy of that version's file below, kept so those
   * links keep resolving. A build artifact.
   */
  static readonly CV_PDF_FILE = "public/cv.pdf";

  /** One folder per CV, holding its PDF and its page images. */
  static readonly CV_PAGES_DIR = "public/cv";

  /** Where one CV's published PDF and page images live. */
  static cvPublicDir(slug: string): string {
    return `${ResourceConstant.CV_PAGES_DIR}/${slug}`;
  }

  /** One CV's downloadable PDF. */
  static cvPdfFile(slug: string): string {
    return `${ResourceConstant.cvPublicDir(slug)}/cv.pdf`;
  }

  // Static members only: the class is a namespace for the constants, and there
  // is nothing to construct.
  private constructor() {}
}
