# Structure rules

## Folders by scope

| Rule | Reason | Example |
|---|---|---|
| `src/lib`, `src/hooks`, `src/components` hold one folder per scope | Find a feature in one place | `apps` `cv` `docs` `effects` `interviews` `portfolio` `projects` `routes` `scroll` `layout` `policy` `shared` |
| A test sits beside its file | Moves together | `src/lib/apps/apps.ts` + `apps.test.ts` |
| Only cross-scope files stay at a root | Keeps roots small | `src/lib/resource-constant.mts`, `format.ts`, `utils.ts` (shadcn alias) |
| Design tokens are their own scope | See [ui.md](ui.md) | `src/lib/design/` |
| A new file goes in its scope's folder; a new scope gets a folder | Nothing new at a root | — |

## Paths — ResourceConstant

| Rule | Reason | Example |
|---|---|---|
| Every content and build-output path lives in [resource-constant.mts](../../src/lib/resource-constant.mts) | A moved file is renamed once | `ResourceConstant.DOCS_DIR` |
| It is `.mts` and imports nothing | Plain-Node CV scripts import it by relative path; `node:path` would break browser bundles | Callers join with `process.cwd()` |
| The one exception: the static CV JSON import in [cv.ts](../../src/lib/cv/cv.ts) | Bundling needs a literal path | A test asserts both agree |

## Routes

| Rule | Reason | Example |
|---|---|---|
| Every URL comes from [routes.ts](../../src/lib/routes/routes.ts) | No hand-written paths in components, tests or the sitemap | `routes.doc(slug)` |
| Top-level sections: `/apps`, `/docs`, `/effects`, `/personal`, `/interview-history` | — | `/personal` holds the portfolio and the CV; its root forwards to the portfolio |
| Keep `/<slug>/` and `/<slug>/privacy_policy/` | Legacy addresses submitted to the app stores | They render a `noindex` meta refresh |
| An app slug may not match a top-level section | `RESERVED_SLUGS`, test-enforced | — |
| Back restores the scroll offset | `ScrollMemory` in the root layout | A fresh navigation starts at the top; an anchor is left alone |
| Each guide remembers where the reader stopped, to the pixel, and goes back there on request | `localStorage` `docs-position:<slug>`: the exact scroll coordinate (`{ y }`), saved 400ms after a scroll and when the page is left, read once on arrival; the detail header's "Continue reading" jumps there in one move, never on its own; offered anywhere past the very top; a value saved by section before is ignored | `useReadingPosition` in `DocArticle`, `ContinueReading` |
| One offset puts a section under the sticky header: `scroll-padding-top` on `html` | A second one (`scroll-mt` on the section) left headings below the line the contents highlight reads | Sections and Markdown headings carry no scroll margin |
| A contents link scrolls by script and checks where it landed | Smooth scrolling stops short when the page grows under it (a lazy image above) or never runs; `scrollToSection` jumps the rest of the way, unless the reader scrolled | `PolicyNav` → `src/lib/scroll/scroll-to-section.ts`; the body's own `#` links too (`useSectionLinks`) |

## Search

| Rule | Reason | Example |
|---|---|---|
| Every search filters what the page already shipped | Static export: no endpoint, no build-time index | `useAppSearch`, [doc-search.ts](../../src/lib/docs/doc-search.ts), [effect-search.ts](../../src/lib/effects/effect-search.ts) |
| Guide search reads diagram dialogs too, and strips Vietnamese diacritics on both sides | Terms are defined there; `ma hoa` must find `mã hoá` | — |
| The guide index filters by topic too, combined with the search | One topic at a time; All, or pressing the chosen one again, shows every guide | `TopicFilter`, only topics that hold a guide |
| Every filter, search box, tab and version picker keeps its choice in the address, never only in component state, replacing the history entry rather than adding one | A reload, Back or a shared link opens on the same view; Back is not filled with every letter typed | `useQueryParam`, `useQueryText` (a box), `useQueryChoice` (fixed options; an unknown value reads as none) in `src/hooks/routes/` |
| Each page's parameter names sit beside each other in `routes.ts`; every search is `q`; a default (no search, the first tab, the first version) leaves the address bare | One place to see what a link can carry; test-checked in `routes.test.ts` | Guides `DOCS_QUERY` (`?topic=ios&q=auth&lang=vi`, a language in the address wins over the stored one), apps `APPS_QUERY` (`?q=`), effects `EFFECTS_QUERY` (`?q=whoosh&kind=audio`, the front page and every category), CV `CV_QUERY` (`?tab=upwork&version=cv_with_freelancer`) |
| What is open, not what is filtered, stays in state | Not a view anyone shares | The effect preview dialog, a folded tree or series group |
| One `SearchInput` for every search box | Two slightly different boxes read worse | `src/components/shared/SearchInput.tsx` |

## Never

| Don't | Instead |
|---|---|
| Delete the legacy `/<slug>/` routes | Keep the meta refresh |
| Import `node:fs` from a client component | Keep loaders server-only; types in `*-model.ts` |
