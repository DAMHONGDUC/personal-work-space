import { PanelRight } from "lucide-react";

const HIDE = "Hide menu";
const SHOW = "Show menu";

/**
 * Folds a guide's side panel away or brings it back, from the detail header.
 * Shown as selected — a soft filled square — while the panel is open, plain
 * once it is folded, like a toolbar toggle. Wide screens only, the only ones
 * with a panel.
 */
export function SidePanelToggle({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const label = collapsed ? SHOW : HIDE;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={!collapsed}
      aria-label={label}
      title={label}
      className={`hidden size-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-200 lg:flex ${
        collapsed
          ? "text-muted hover:bg-foreground/10 hover:text-foreground"
          : "bg-foreground/15 text-foreground hover:bg-foreground/20"
      }`}
    >
      {/* A window with its panel on the right, where the guide's panel sits. */}
      <PanelRight aria-hidden className="size-[18px]" />
    </button>
  );
}
