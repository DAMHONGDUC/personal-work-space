"use client";

import { useRef } from "react";
import type { NavItem } from "@/components/policy/PolicyNav";
import { ReadingProgress } from "@/components/shared/ReadingProgress";
import { DocBlocks } from "@/components/docs/DocBlocks";
import { DocHero } from "@/components/docs/DocHero";
import { LanguageSwitch } from "@/components/docs/LanguageSwitch";
import { ResumeReading } from "@/components/docs/ResumeReading";
import { SeriesHub } from "@/components/docs/SeriesHub";
import { SidePanelToggle } from "@/components/docs/SidePanelToggle";
import { ContinueReading } from "@/components/docs/ContinueReading";
import { HeaderSlot } from "@/components/layout/HeaderSlot";
import { DocHeaderTitle } from "@/components/docs/DocHeaderTitle";
import { SeriesContents, SeriesPager, SeriesShortcuts } from "@/components/docs/SeriesNav";
import { MobileToc, SidebarToc } from "@/components/policy/PolicyToc";
import { Prose } from "@/components/policy/Prose";
import { Section } from "@/components/policy/Section";
import { useDocLanguage } from "@/hooks/docs/useDocLanguage";
import { useReadingPosition } from "@/hooks/docs/useReadingPosition";
import { useSidePanel } from "@/hooks/docs/useSidePanel";
import { useSectionLinks } from "@/hooks/scroll/useSectionLinks";
import {
  type Lang,
  type Doc,
  type SeriesPage,
} from "@/lib/docs/doc-model";
import { routes } from "@/lib/routes/routes";
import { seriesTrail } from "@/lib/docs/series-tree";
import { playArrival } from "@/lib/docs/arrival-animation";
import { AppSpacings } from "@/lib/design/app-spacings";
import { AppColors } from "@/lib/design/app-colors";
import { AppTextStyles } from "@/lib/design/app-text-styles";

/**
 * One guide, in whichever language the reader picked.
 *
 * Every language is resolved at build time and shipped together, so switching
 * is a re-render: no request, no navigation, and because section ids are the
 * same in both, the anchor you arrived on still points at the same place.
 *
 * The contents panel is pinned on the right on wide screens: the series' pages
 * (when the guide is one page of a series) above the page's own sections. On
 * smaller screens, which have no panel, the series is a card above the intro
 * and the sections a collapsed list. The previous and next page are linked
 * below the last section. The page remembers where the reader stopped and,
 * next time, offers to go back there.
 *
 * A series' hub page is the parent of its panels: its cards, one per panel,
 * take the whole width, with no contents column, panel tabs or pager.
 */
export function DocArticle({
  versions,
  series,
}: {
  versions: Record<Lang, Doc>;
  series?: SeriesPage[];
}) {
  const [chosen, setLang] = useDocLanguage(versions.en.defaultLang);
  const [collapsed, setCollapsed] = useSidePanel();
  // The body's own #section links scroll like the contents list does.
  const body = useRef<HTMLDivElement>(null);
  useSectionLinks(body);
  // A guide written in one language is read in it whatever the reader chose,
  // and offers no switch.
  const only = versions.en.languages?.length === 1 ? versions.en.languages[0] : undefined;
  const lang = only ?? chosen;
  const doc = versions[lang];
  const numbered = doc.numbered !== false;

  const toc: NavItem[] = doc.sections.map((section) => ({
    id: section.id,
    title: section.title,
  }));

  // Where the reader left this guide last time, offered back on arrival.
  const reading = useReadingPosition(doc.slug, toc.map((item) => item.id));
  const resumeAt = reading.offer && doc.sections.find((section) => section.id === reading.offer!.section);
  const lastAt = reading.last && doc.sections.find((section) => section.id === reading.last!.section);
  // Back to where the reader stopped: an instant jump, then the body fades up
  // and the section glows, instead of scrolling through everything between.
  const continueReading = () => playArrival(body.current, reading.resume(), AppColors.tint(AppColors.DOCS, 12));

  return (
    <>
      <ReadingProgress accent={AppColors.DOCS} />

      {/* The detail header: the guide's title on the left, its controls on the
          right; the hub has no side panel to fold. */}
      <HeaderSlot side="start">
        <DocHeaderTitle title={doc.title} lang={lang} />
      </HeaderSlot>
      <HeaderSlot side="end">
        {!doc.hub && <SidePanelToggle collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />}
        {lastAt && <ContinueReading section={lastAt.title} lang={lang} onResume={continueReading} />}
      </HeaderSlot>

      <DocHero
        doc={doc}
        lang={lang}
        crumbs={
          series &&
          seriesTrail(series, doc.slug).map(({ page, label }) => ({
            label: label ?? page.title[lang],
            href: routes.doc(page.slug),
          }))
        }
        actions={series && !doc.hub && <SeriesShortcuts pages={series} current={doc.slug} />}
      >
        {!only && <LanguageSwitch lang={lang} onChange={setLang} accent={AppColors.DOCS} />}
      </DocHero>

      {/* The chrome around the guide is English whatever the body is, so the
          body carries its own lang for screen readers and hyphenation. */}
      {doc.hub && series ? (
        <main
          key={doc.slug}
          lang={lang}
          className={`${AppSpacings.CONTAINER} ${AppSpacings.AFTER_HERO} ${AppSpacings.PAGE_BOTTOM} doc-content-in flex flex-col gap-10`}
        >
          <Prose paragraphs={doc.intro} />
          <SeriesHub cards={doc.hub} sections={doc.sections} pages={series} lang={lang} />
        </main>
      ) : (
        <main lang={lang} className={`${AppSpacings.CONTAINER} ${AppSpacings.AFTER_HERO} ${AppSpacings.PAGE_BOTTOM}`}>
          <MobileToc items={toc} accent={AppColors.DOCS} numbered={numbered} />

          {/* Folded from the header's button, the panel's column slides to nothing and the
              body widens into it; unfolded, the reverse. */}
          <div
            className={`grid gap-12 transition-[grid-template-columns,column-gap] duration-300 ease-(--pf-ease) motion-reduce:transition-none ${
              collapsed ? "lg:grid-cols-[minmax(0,1fr)_0rem] lg:gap-x-0" : "lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-12"
            }`}
          >
            {/* Keyed by page, so opening another guide plays its body in afresh. */}
            <div key={`body-${doc.slug}`} ref={body} className="doc-content-in flex min-w-0 flex-col gap-14">
              {series && <SeriesContents pages={series} current={doc.slug} lang={lang} />}

              <Prose paragraphs={doc.intro} />

              {doc.sections.map((section, index) => (
                <Section
                  key={section.id}
                  id={section.id}
                  number={numbered ? index + 1 : undefined}
                  title={section.title}
                  accent={AppColors.DOCS}
                >
                  {section.summary && (
                    <p className={`${AppTextStyles.BODY} -mt-1 max-w-[80ch]`}>
                      {section.summary}
                    </p>
                  )}
                  <DocBlocks
                    blocks={section.blocks}
                    accent={AppColors.DOCS}
                    lang={lang}
                  />
                </Section>
              ))}

              {series && <SeriesPager pages={series} current={doc.slug} lang={lang} />}
            </div>

            {/* On the right of the body, where the eye ends a line. */}
            {/* Keyed by page, so moving through a series starts the panel at
                the top, on the new page's first contents entry. */}
            <SidebarToc
              key={doc.slug}
              items={toc}
              accent={AppColors.DOCS}
              numbered={numbered}
              framed
              folded={collapsed}
            >
              {series && (
                <SeriesContents pages={series} current={doc.slug} lang={lang} variant="sidebar" />
              )}
            </SidebarToc>
          </div>
        </main>
      )}

      {resumeAt && (
        <ResumeReading
          section={resumeAt.title}
          lang={lang}
          onResume={continueReading}
          onDismiss={reading.dismiss}
        />
      )}
    </>
  );
}
