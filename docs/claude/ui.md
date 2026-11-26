# UI rules

## Route files compose, components style

| Rule | Reason | Example |
|---|---|---|
| No `className` and no `style` under `src/app` | A page says what is on it; style lives in components | `<PageContainer>`, `<PortfolioHero portfolio={portfolio} />` |
| Page-level layout comes from `src/components/layout/` | One source per layout | `PageContainer`, `PageIntro`, `CompactPageHeader`, `CardGrid`, `WithSidebar`, `MessageBlock`, `SiteDocument`, `SiteShell` |
| Add a named spacing to `PageContainer`, never a one-off class | — | `spacing="afterHero"` |

Enforced by [route-markup.test.ts](../../tests/route-markup.test.ts).

## Design tokens — `src/lib/design/`

| Token class | Holds | Rule |
|---|---|---|
| `AppColors` | Section accents, note tones, `BRAND` colours, `tint(color, percent)` | Every colour the code picks; the theme palette stays in `globals.css`; an app's accent stays in its JSON |
| `AppTextStyles` | Type scale by role: `PAGE_TITLE`, `LEAD`, `BODY`, `CAPTION`, `EYEBROW` … | Combine with layout classes: `` `${AppTextStyles.CAPTION} mt-6` ``; never restate a role |
| `AppSpacings` | Page gaps | See below |

Enforced by [design-tokens.test.ts](../../tests/design-tokens.test.ts): no hex colour, no hand-written `color-mix`, no restated text role outside `src/lib/design` (shadcn `components/ui` exempt).

## Page gaps — `AppSpacings`

| Token | Where |
|---|---|
| `CONTAINER` | The content column — width (`max-w-7xl`) and side gutters (16px phone → 32px desktop) — for the header, footer, every hero and page body; running text is capped at `max-w-[80ch]` |
| `PAGE_TOP` | First thing under the sticky header: `PageContainer`, every hero, `LegacyRedirect` |
| `PAGE_BOTTOM` | Before the footer |
| `AFTER_HERO` | Between a hero and the page body |
| `HERO_BOTTOM` | Inside a hero's foot |
| `PORTFOLIO_GAP` | The portfolio's only gap: hero → body (`PortfolioTheme`) and section → section (`PortfolioSections`); sections carry no padding |

Never write a page-level `pt-*`/`pb-*` by hand; change the constant.

## shadcn/ui

| Rule | Reason | Example |
|---|---|---|
| Take anything the registry ships from the registry | No hand-rolled substitutes, no second component library | `npx shadcn@latest add <component>` |
| Components live in `src/components/ui` (Radix, style `radix-nova`) and are edited in place | They are ours once generated | — |
| One palette: shadcn names alias the site's colours in `globals.css` | `--muted` means muted **text** here, a surface in shadcn | Never run `shadcn init` over the file |
| Dark mode: `@custom-variant dark (@media (prefers-color-scheme: dark))` | Correct first paint of a static export | No `.dark` class, no toggle |
| shadcn for buttons, badges, inputs, tables, alerts, tabs (the CV page), the diagram dialog | Heroes, cards, diagrams, table of contents are hand-written |
| Code blocks: one look everywhere — bar (language + `CopyButton`), Shiki colours from `--shiki-light` / `--shiki-dark` chosen by colour scheme | Styles in globals.css (`.code-block`, `.md-code`, `.shiki`); copying goes through `copyText`, which falls back to select-and-copy | — |

## Section numbers

| Page | Numbered | Rule |
|---|---|---|
| Guides, privacy policies | Yes: `1.`, `2.` … | The number is a prop on `Section`, derived from the same list as the table of contents — never a CSS counter |
| Portfolio | No | An introduction; sections from `PORTFOLIO_SECTIONS`, which also builds the header nav |
| CV | Never | Jobs too: newest first, unnumbered |

A divider in synced Markdown sits 20px from the content above and below, the same both ways (`.md-body hr`).

Nesting reads by a small step in, never a deep one: a section's body sits `pl-3`/`sm:pl-4` in from its heading (`Section`), a nested Markdown heading's content `0.75rem` further (`.md-body dd > dl > dd`), and a series group's pages `ml-3` under the group's name (`SeriesContents`).

A guide's body is framed like its panel (rounded, bordered, on the surface colour), its sections parted by two accent hairlines that fade to the edges, meeting with a gap at a small glowing diamond (`SectionDivider`). A guide's contents panel is pinned on the **right** of the body on wide screens (`SidebarToc`, 18rem, in `DocArticle`): the series' pages first (`SeriesContents variant="sidebar"`, scrolled to the current page), then "On this page", in a column of fixed height (`h-[calc(100vh-7rem)]`) that "On this page" fills below the series, so neither block changes height with what it lists or what is folded; each block scrolls on its own under a heading tinted with the accent that stays in view (`PanelHeading`). A series with panels shows only the panel holding the current page, under its name with the count, at a fixed height (`h-[45vh]`; a card's list `h-72`) so folding never resizes it, "On this page" taking the rest; the panel holds no shortcut into the others — that is the header's — and a button into each later panel (`PanelButton`) sits on the series' card in the index (`panelShortcuts`) and the header of every page of the series shows a button per panel under its tagline, the panel being read filled with the accent (`SeriesShortcuts` in `DocHero`'s `actions`), so Base docs and each sprint guide are one click away on any screen; the sprint holding the current page is filled with the accent, white text, so it reads apart from the page inside it, which is only tinted; folding slides the height (grid rows `0fr ↔ 1fr`, the folded list `inert`) and turns the chevron, on `--pf-ease`, never under `prefers-reduced-motion`; nothing else animates when a page opens but the "On this page" entries, which slide in one after another (`.toc-item-in`, 25ms apart, sideways so no measured height moves, never under `prefers-reduced-motion`), and the body, which fades up 0.5rem when another guide opens (`.doc-content-in`, keyed by slug), and the panel is scrolled to the current page before paint (`useLayoutEffect`), since every page draws it afresh and anything else flickers on each click; the header's breadcrumb walks the same levels, every step a link (`seriesTrail`: All guides / SiteLog / iOS sprint guides / S1 — Auth and projects / F02 — Auth); a group opened by its own page (a sprint's README) is one row that folds and unfolds anywhere it is clicked, that page first inside as "Overview", only the group holding the current page unfolded (`seriesPanels` in `series-tree.ts`); below `lg` each panel is its own card. A click selects the item at once and scrolls there; a series link opens the page at its first section. The selected item, in both lists, is tinted (`AppColors.tint(accent, 12)`), in the accent (colour only, never weight, so the text keeps its width), with a 2px bar; the tint and bar are one `SlidingMarker` behind the list that slides up or down to the next item on `--pf-ease` (in the series list from the link the last page marked, remembered across pages), glides along when folding moves the items, and hides when the selected item is folded away. A guide's own page (`isDocPage`) has the detail header: no publisher name; on its left the guide's title, always shown (`DocHeaderTitle`), and on its right, before Home, the page's controls, each drawn into its slot by `HeaderSlot` (`start`, `end`): a button that folds the panel away and gives the body its column ("Hide menu" / "Show menu", wide screens only, not on a hub; `SidePanelToggle`): the panel stays in the page, fading out and `inert`, while its column slides to nothing and the body widens into it (grid columns and gap on `--pf-ease`, 300ms), and back; and "Continue reading", back to where the reader stopped last visit, shown whenever there is such a place (`ContinueReading`, `useReadingPosition().last`): one instant jump, never a scroll through the page, to the pixel where they stopped (section + offset), then the body fades up (`playArrival`), nothing under reduced motion; there is no bar at the foot of the window; every other page keeps the base header, name on the left; the choice is remembered across pages and visits (`useSidePanel`, `localStorage` `docs-side-panel`, wrapped so a blocked store still toggles). Below `lg` there is no panel: the series is a card above the intro and the sections a collapsed list. The privacy policies keep theirs on the right too.

## Footer

| Rule | Reason |
|---|---|
| Copyright line only | The home page lists every section; the portfolio stands alone |
