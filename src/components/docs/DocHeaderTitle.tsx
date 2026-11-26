import type { Lang } from "@/lib/docs/doc-model";
import { AppTextStyles } from "@/lib/design/app-text-styles";

/**
 * The guide's title on the left of the detail header, always shown, so the
 * reader sees which guide this is at any scroll.
 */
export function DocHeaderTitle({ title, lang }: { title: string; lang: Lang }) {
  return (
    <p lang={lang} className={`${AppTextStyles.CARD_TITLE_SM} truncate`}>
      {title}
    </p>
  );
}
