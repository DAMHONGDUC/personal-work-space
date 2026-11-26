import { ChevronLeft, PanelLeftOpen } from "lucide-react";
import { AppColors } from "@/lib/design/app-colors";

const HIDE = "Hide menu";
const SHOW = "Show menu";

/**
 * Folds a guide's side panel away: a round handle on the panel's right edge,
 * near its top, taking no room of its own — the way a drawer is closed.
 */
export function SidePanelHandle({ onCollapse }: { onCollapse: () => void }) {
  return (
    <button
      type="button"
      onClick={onCollapse}
      aria-expanded
      aria-label={HIDE}
      title={HIDE}
      className="group absolute top-5 -right-3.5 z-20 flex size-7 items-center justify-center rounded-full border border-border-soft bg-surface shadow-md transition-[color,border-color,scale] duration-200 hover:scale-110 hover:text-foreground"
      style={{ color: AppColors.DOCS }}
    >
      <ChevronLeft aria-hidden className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
    </button>
  );
}

/**
 * What is left of a folded side panel: a slim framed rail, as tall as the
 * panel was and pinned like it, that opens it again anywhere it is clicked.
 */
export function SidePanelRail({ onExpand }: { onExpand: () => void }) {
  return (
    <aside className="hidden lg:block">
      <button
        type="button"
        onClick={onExpand}
        aria-expanded={false}
        aria-label={SHOW}
        title={SHOW}
        className="group sticky top-24 flex h-[calc(100vh-7rem)] w-10 flex-col items-center gap-3 rounded-2xl border border-border-soft bg-surface py-4 text-muted transition-colors duration-200 hover:text-foreground"
      >
        <PanelLeftOpen aria-hidden className="size-5" style={{ color: AppColors.DOCS }} />
        {/* Read bottom to top along the rail, like a book's spine. */}
        <span className="text-xs font-medium tracking-wider uppercase [writing-mode:vertical-rl] rotate-180">
          Menu
        </span>
      </button>
    </aside>
  );
}
