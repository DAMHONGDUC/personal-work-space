import { BookOpenText } from "lucide-react";
import type { Lang } from "@/lib/docs/doc-model";
import { AppColors } from "@/lib/design/app-colors";

const LABELS = {
  resume: { en: "Continue reading", vi: "Đọc tiếp" },
} satisfies Record<string, Record<Lang, string>>;

/**
 * In the detail header: back to where the reader stopped in this guide last
 * time, at any point of the visit. Drawn only when there is such a place.
 */
export function ContinueReading({ section, lang, onResume }: { section: string; lang: Lang; onResume: () => void }) {
  const label = LABELS.resume[lang];

  return (
    <button
      type="button"
      onClick={onResume}
      title={`${label}: ${section}`}
      className="flex h-8 shrink-0 items-center gap-2 rounded-lg border px-2.5 text-sm transition-colors duration-200 hover:bg-[var(--resume-tint)]"
      style={
        {
          color: AppColors.DOCS,
          borderColor: AppColors.tint(AppColors.DOCS, 35),
          "--resume-tint": AppColors.tint(AppColors.DOCS, 15),
        } as React.CSSProperties
      }
    >
      <BookOpenText aria-hidden className="size-4" />
      <span className="max-sm:sr-only">{label}</span>
    </button>
  );
}
