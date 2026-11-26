import { AppColors } from "@/lib/design/app-colors";

/**
 * The rule between two sections of a guide: a line in the accent, strongest in
 * the middle and fading to the edges, with a dot at its centre, so where one
 * section ends and the next begins is plain at a glance.
 */
export function SectionDivider({ accent = AppColors.DOCS }: { accent?: string }) {
  return (
    <div role="separator" aria-hidden className="relative flex items-center justify-center">
      <span
        className="h-0.5 w-full rounded-full"
        style={{ background: `linear-gradient(to right, transparent, ${accent} 50%, transparent)` }}
      />
      <span
        className="absolute size-2 rounded-full ring-4"
        style={{ backgroundColor: accent, ["--tw-ring-color" as string]: AppColors.tint(accent, 20) }}
      />
    </div>
  );
}
