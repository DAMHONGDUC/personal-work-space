import { AppColors } from "@/lib/design/app-colors";

/**
 * The rule between two sections of a guide: two hairlines in the accent that
 * fade out towards the edges, meeting at a small glowing diamond with a gap
 * around it, so where one section ends and the next begins is plain at a
 * glance without a heavy bar across the page.
 */
export function SectionDivider({ accent = AppColors.DOCS }: { accent?: string }) {
  const glow = AppColors.tint(accent, 45);
  const line = (towards: "left" | "right") => (
    <span
      className="h-px flex-1"
      style={{
        background: `linear-gradient(to ${towards}, ${accent}, transparent)`,
        boxShadow: `0 0 6px ${AppColors.tint(accent, 30)}`,
      }}
    />
  );

  return (
    <div role="separator" aria-hidden className="flex items-center gap-3">
      {line("left")}
      <span
        className="size-2 rotate-45 rounded-[2px]"
        style={{ backgroundColor: accent, boxShadow: `0 0 0 3px ${AppColors.tint(accent, 18)}, 0 0 12px ${glow}` }}
      />
      {line("right")}
    </div>
  );
}
