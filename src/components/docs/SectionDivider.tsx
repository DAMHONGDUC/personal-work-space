import { AppColors } from "@/lib/design/app-colors";

/**
 * The rule between two sections of a guide: one hairline in the accent with
 * a soft glow, strongest in the middle and fading out towards the edges, so
 * where one section ends and the next begins is plain at a glance.
 */
export function SectionDivider({ accent = AppColors.DOCS }: { accent?: string }) {
  return (
    <div
      role="separator"
      aria-hidden
      className="h-px w-full"
      style={{
        background: `linear-gradient(to right, transparent, ${accent} 50%, transparent)`,
        boxShadow: `0 0 6px ${AppColors.tint(accent, 30)}`,
      }}
    />
  );
}
