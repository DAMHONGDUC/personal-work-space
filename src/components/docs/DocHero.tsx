import { Fragment } from "react";
import Link from "next/link";
import { AppIcon } from "@/components/shared/AppIcon";
import { Badge } from "@/components/ui/badge";
import {
  type Lang,
  type Doc,
} from "@/lib/docs/doc-model";
import { formatDate } from "@/lib/format";
import { routes } from "@/lib/routes/routes";
import { AppSpacings } from "@/lib/design/app-spacings";
import { AppColors } from "@/lib/design/app-colors";
import { AppTextStyles } from "@/lib/design/app-text-styles";

/**
 * Header of one guide. Same gradient trick as the policy hero: it runs up behind
 * the transparent site header so the two read as one block at the top of the
 * page.
 */
export function DocHero({
  doc,
  lang,
  crumbs = [{ label: doc.title, href: routes.doc(doc.slug) }],
  actions,
  leading,
  children,
}: {
  doc: Doc;
  lang: Lang;
  /**
   * The breadcrumb after "All guides", the page itself last: a series page
   * lists where it sits (SiteLog / iOS sprint guides / S1 / F02). Every step links.
   */
  crumbs?: { label: string; href: string }[];
  /** A control before the breadcrumb, e.g. the button that folds the side panel. */
  leading?: React.ReactNode;
  /** Buttons under the tagline, e.g. into the series' next panel. */
  actions?: React.ReactNode;
  /** The language switch, placed alongside the guide's metadata. */
  children?: React.ReactNode;
}) {
  const meta = [
    { label: "Updated", value: formatDate(doc.lastUpdated) },
    { label: "Reading time", value: doc.readingTime },
    { label: "Sections", value: String(doc.sections.length) },
  ];

  return (
    <header className="relative border-b border-border-soft">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-16 bottom-0"
        style={{
          background: `linear-gradient(to bottom,
            ${AppColors.tint(AppColors.DOCS, 20)} 0%,
            ${AppColors.tint(AppColors.DOCS, 15)} 30%,
            ${AppColors.tint(AppColors.DOCS, 9)} 55%,
            ${AppColors.tint(AppColors.DOCS, 3)} 78%,
            transparent 100%)`,
        }}
      />

      <div className={`relative ${AppSpacings.CONTAINER} ${AppSpacings.HERO_BOTTOM} ${AppSpacings.PAGE_TOP}`}>
        <nav aria-label="Breadcrumb" className={`${AppTextStyles.SMALL} flex flex-wrap items-baseline gap-y-1 pb-9`}>
          {leading}
          <Link href={routes.docs} className="transition-colors hover:text-foreground">
            All guides
          </Link>
          {crumbs.map((crumb, index) => {
            const last = index === crumbs.length - 1;

            return (
              <Fragment key={`${crumb.href}-${crumb.label}`}>
                <span aria-hidden className="px-2 opacity-50">/</span>
                <Link
                  href={crumb.href}
                  lang={lang}
                  aria-current={last ? "page" : undefined}
                  className={`transition-colors hover:text-foreground ${last ? "text-foreground" : ""}`}
                >
                  {crumb.label}
                </Link>
              </Fragment>
            );
          })}
        </nav>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
          <AppIcon icon={doc.icon} accent={AppColors.DOCS} size="lg" />
          <div className="flex min-w-0 flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {doc.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="rounded-md">
                  {tag}
                </Badge>
              ))}
            </div>
            <h1
              lang={lang}
              className={AppTextStyles.HERO_TITLE}
            >
              {doc.title}
            </h1>
            <p lang={lang} className={`${AppTextStyles.BODY} max-w-[72ch]`}>
              {doc.tagline}
            </p>
            {actions && <div className="pt-2">{actions}</div>}
          </div>
        </div>

        <div className="mt-9 flex flex-wrap items-end justify-between gap-6">
          <dl className="flex flex-wrap gap-x-10 gap-y-3 text-sm">
            {meta.map((item) => (
              <div key={item.label}>
                <dt className={`${AppTextStyles.CAPTION} uppercase tracking-wider`}>
                  {item.label}
                </dt>
                <dd lang={lang} className="mt-1 font-medium">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          {children}
        </div>
      </div>
    </header>
  );
}
