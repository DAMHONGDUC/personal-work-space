import { ChevronsLeft, ChevronsRight } from "lucide-react";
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
  // Points where the panel goes: out to the right when shown, back in from it when folded.
  const Icon = collapsed ? ChevronsLeft : ChevronsRight;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={!collapsed}
      aria-label={label}
      title={label}
      className="hidden size-8 shrink-0 items-center justify-center self-center rounded-lg border transition-colors duration-200 hover:bg-[var(--toggle-tint)] lg:flex"
      style={
        {
          color: AppColors.DOCS,
          borderColor: AppColors.tint(AppColors.DOCS, 35),
          "--toggle-tint": AppColors.tint(AppColors.DOCS, 15),
        } as React.CSSProperties
      }
    >
      <Icon aria-hidden className="size-4" />
    </button>
  );
}
