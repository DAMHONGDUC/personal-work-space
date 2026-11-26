import { TableOfContents } from "lucide-react";
import { AppColors } from "@/lib/design/app-colors";

const HIDE = "Hide menu";
const SHOW = "Show menu";

/**
 * Folds a guide's side panel away or brings it back, from the site header,
 * before the brand: in reach on every scroll, above the panel it folds. Wide
 * screens only, the only ones with a panel.
 */
export function SidePanelToggle({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const label = collapsed ? SHOW : HIDE;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={!collapsed}
      aria-pressed={!collapsed}
      aria-label={label}
      title={label}
      className="hidden size-8 shrink-0 items-center justify-center self-center rounded-lg border transition-colors duration-200 hover:bg-[var(--toggle-tint)] lg:flex"
      // Pressed while the panel is shown: filled with the accent; folded, only outlined.
      style={
        {
          color: collapsed ? AppColors.DOCS : "white",
          backgroundColor: collapsed ? undefined : AppColors.DOCS,
          borderColor: collapsed ? AppColors.tint(AppColors.DOCS, 35) : AppColors.DOCS,
          "--toggle-tint": AppColors.tint(AppColors.DOCS, 15),
        } as React.CSSProperties
      }
    >
      <TableOfContents aria-hidden className="size-4" />
    </button>
  );
}
