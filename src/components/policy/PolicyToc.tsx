import { PolicyNav, type NavItem } from "@/components/policy/PolicyNav";
import { PanelHeading } from "@/components/shared/PanelHeading";

/** Collapsed table of contents, shown instead of the sidebar on small screens. */
export function MobileToc({
  items,
  accent,
  numbered,
}: {
  items: NavItem[];
  accent: string;
  numbered?: boolean;
}) {
  return (
    <details className="mb-10 rounded-xl border border-border-soft bg-surface lg:hidden">
      <summary className="cursor-pointer list-none px-5 py-3.5 text-sm font-medium marker:content-none">
        On this page
        <span className="float-right text-muted">{items.length} sections</span>
      </summary>
      <div className="border-t border-border-soft px-5 py-3">
        <PolicyNav items={items} accent={accent} numbered={numbered} />
      </div>
    </details>
  );
}

/**
 * Sticky sidebar table of contents for wide screens, on whichever side the
 * page places it — the privacy policies on the right, the guides on the left. `children` sit above the
 * contents — a guide's series list — in a box of their own capped at 40% of
 * the window, so a long series never pushes the page's contents out of view;
 * each part scrolls on its own.
 */
export function SidebarToc({
  items,
  accent,
  numbered,
  framed = false,
  folded = false,
  children,
}: {
  items: NavItem[];
  accent: string;
  numbered?: boolean;
  /** Draws the column as one rounded rectangle, as a guide's panel. */
  framed?: boolean;
  /**
   * Folded away: faded out and out of reach (`inert`) while its column
   * narrows to nothing; clipped sideways only, so the column stays sticky.
   */
  folded?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <aside
      inert={folded}
      data-folded={folded || undefined}
      className={`hidden overflow-x-clip transition-[opacity,translate] duration-300 ease-(--pf-ease) motion-reduce:transition-none lg:block ${
        folded ? "pointer-events-none translate-x-4 opacity-0" : "translate-x-0 opacity-100"
      }`}
    >
      {/* One fixed height for the column: each block above the contents has its
          own and scrolls on its own (`data-scroll-panel`), and the contents
          take the rest, so no block grows or shrinks with what it lists. */}
      <div
        data-toc-column
        className={`sticky top-24 flex h-[calc(100vh-7rem)] flex-col ${
          // A fixed width when framed, so the panel never reflows while its column slides.
          framed ? "w-72 gap-3 rounded-2xl border border-border-soft bg-surface p-4" : "gap-8 pb-6"
        }`}
      >
        {children}
        {/* Under a series list, the whole block sits 16px in: the page's
            sections read as that page's children. */}
        <nav
          aria-label="On this page"
          className={`flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto border-border-soft [scrollbar-width:thin] ${
            framed ? "rounded-xl border pb-2" : "border-l"
          } ${children ? "ml-4" : ""}`}
        >
          <PanelHeading accent={accent} strong={framed}>
            On this page
          </PanelHeading>
          <PolicyNav items={items} accent={accent} numbered={numbered} animated={framed} />
        </nav>
      </div>
    </aside>
  );
}
