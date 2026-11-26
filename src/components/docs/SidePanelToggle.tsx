import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { AppColors } from "@/lib/design/app-colors";

const HIDE = "Hide menu";
const SHOW = "Show menu";

/**
 * Folds a guide's side panel away or brings it back, from the page header,
 * where the breadcrumb starts: the panel sits right below it, so the button
 * reads as the panel's own. Wide screens only, the only ones with a panel.
 */
export function SidePanelToggle({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const label = collapsed ? SHOW : HIDE;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={!collapsed}
      aria-label={label}
      title={label}
      className="mr-3 hidden size-8 shrink-0 items-center justify-center self-center rounded-lg border transition-colors duration-200 hover:bg-[var(--toggle-tint)] lg:flex"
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
