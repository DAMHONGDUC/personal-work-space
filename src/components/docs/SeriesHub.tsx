import Link from "next/link";
import { AppIcon } from "@/components/shared/AppIcon";
import type { DocSection, HubCard, Lang, SeriesPage } from "@/lib/docs/doc-model";
import { hubPanels } from "@/lib/docs/series-tree";
import { routes } from "@/lib/routes/routes";
import { AppColors } from "@/lib/design/app-colors";
import { AppTextStyles } from "@/lib/design/app-text-styles";

/**
 * A series' hub page: one card per panel ("Overview", "Backend", "Android",
 * "iOS"), each opening on its panel's first page and listing its pages and
 * groups as their own links, like a guide card in the index lists sections.
 *
 * Each card carries the id of the section that describes it, so the index
 * card's section links land on it.
 */
export function SeriesHub({
  cards,
  sections,
  pages,
  current,
  lang,
}: {
  cards: HubCard[];
  sections: DocSection[];
  pages: SeriesPage[];
  current: string;
  lang: Lang;
}) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {hubPanels(cards, pages, current, lang).map(({ card, start, pages: count, entries }) => (
        <article
          key={card.panel}
          id={sections.find((section) => section.title === card.panel)?.id}
          className="relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-border-soft bg-surface p-6"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-32"
            style={{ background: `linear-gradient(to bottom, ${AppColors.tint(AppColors.DOCS, 10)} 0%, transparent 100%)` }}
          />

          <div className="relative flex items-start gap-4">
            <AppIcon icon={card.icon} accent={AppColors.DOCS} size="lg" />
            <div className="flex min-w-0 flex-col gap-1.5">
              <h2 className={AppTextStyles.CARD_TITLE}>
                <Link href={routes.doc(start.slug)} className="transition-opacity hover:opacity-70">
                  {/* The whole card opens the panel, except where an entry link sits. */}
                  <span aria-hidden className="absolute inset-0" />
                  {card.panel}
                </Link>
              </h2>
              <p className={AppTextStyles.BODY_SM}>{card.description}</p>
            </div>
          </div>

          <ul className="relative flex flex-wrap gap-2">
            {entries.map((entry) => (
              <li key={entry.page.slug}>
                <Link
                  href={routes.doc(entry.page.slug)}
                  className="relative flex items-center rounded-lg border border-border-soft bg-background px-3 py-1.5 text-sm transition-colors hover:border-foreground/25"
                >
                  {entry.label}
                </Link>
              </li>
            ))}
          </ul>

          <p className={`${AppTextStyles.CAPTION} relative mt-auto`}>
            {count} {count === 1 ? "page" : "pages"}
          </p>
        </article>
      ))}
    </div>
  );
}
