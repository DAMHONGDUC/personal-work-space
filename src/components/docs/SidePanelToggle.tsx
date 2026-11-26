const HIDE = "Hide menu";
const SHOW = "Show menu";

/**
 * Lines with a panel beside them on the right: the page's text and the side
 * panel next to it. Drawn here, as no icon in the set reads that way.
 */
function PanelIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[18px]"
    >
      <path d="M3 7h6M3 12h6M3 17h6" />
      <rect x="13" y="4" width="8" height="16" rx="2.5" />
    </svg>
  );
}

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
      <PanelIcon />
    </button>
  );
}
