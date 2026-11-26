import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { AppColors } from "@/lib/design/app-colors";

/**
 * Folds a guide's side panel away or brings it back. Open, it sits at the top
 * of the panel and folds it; folded, it is all that is left of the column,
 * pinned under the header so it is in reach however far the reader scrolled.
 */
export function SidePanelToggle({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const label = collapsed ? "Show menu" : "Hide menu";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={!collapsed}
      aria-label={label}
      title={label}
      className={`flex shrink-0 items-center gap-2 rounded-lg border border-border-soft text-sm text-muted transition-colors hover:text-foreground ${
        collapsed ? "size-10 justify-center bg-surface" : "self-end px-2.5 py-1.5"
      }`}
      style={{ borderColor: AppColors.tint(AppColors.DOCS, 30) }}
    >
      <Icon aria-hidden className="size-4" style={{ color: AppColors.DOCS }} />
      {!collapsed && <span>{label}</span>}
    </button>
  );
}
