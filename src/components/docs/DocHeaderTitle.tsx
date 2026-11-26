"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/docs/doc-model";
import { AppTextStyles } from "@/lib/design/app-text-styles";

/** The id of the guide's own title in its hero, which the header's copy waits on. */
export const DOC_TITLE_ID = "doc-title";

/**
 * The guide's title on the left of the detail header, shown once the hero's
 * own title has scrolled up under the header, so the two are never on screen
 * at once and the reader always sees which guide this is.
 */
export function DocHeaderTitle({ title, lang }: { title: string; lang: Lang }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const heading = document.getElementById(DOC_TITLE_ID);
    if (!heading || typeof IntersectionObserver === "undefined") return;

    // The top margin is the header's height: the title counts as gone once it is under the bar.
    const observer = new IntersectionObserver(
      ([entry]) => setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: "-64px 0px 0px 0px" },
    );
    observer.observe(heading);
    return () => observer.disconnect();
  }, [title]);

  return (
    <p
      lang={lang}
      aria-hidden={!shown}
      className={`${AppTextStyles.CARD_TITLE_SM} truncate transition-[opacity,translate] duration-300 ease-(--pf-ease) motion-reduce:transition-none ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0"
      }`}
    >
      {title}
    </p>
  );
}
