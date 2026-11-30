"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { parsePosition, readStoredPosition, writePosition } from "@/lib/docs/reading-position";

/** Wait this long after the last scroll before saving, so a scroll saves once. */
const SAVE_DELAY_MS = 400;

/**
 * What was stored when the guide was opened, read once per visit. Later saves
 * must not change it: Continue reading goes back to where the reader was when
 * they arrived, not to where they are now.
 */
const arrival = new Map<string, string | null>();

const subscribe = () => () => {};

/**
 * Remembers where the reader is in a guide: the exact scroll coordinate.
 *
 * Saves on scroll and when the page is left. Returns `last`, the place found
 * on arrival — set for the whole visit, `null` at the very top — and
 * `resume`, which jumps straight back to it.
 */
export function useReadingPosition(slug: string) {
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      if (!arrival.has(slug)) arrival.set(slug, readStoredPosition(slug));
      return arrival.get(slug) ?? null;
    },
    () => null,
  );
  const saved = useMemo(() => parsePosition(raw), [raw]);

  useEffect(() => {
    let timer = 0;

    const save = () => writePosition(slug, { y: Math.round(window.scrollY) });
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(save, SAVE_DELAY_MS);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", save);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", save);
      // The next visit reads the storage afresh.
      arrival.delete(slug);
    };
  }, [slug]);

  // Anywhere past the very top of the guide is a place worth going back to.
  const last = saved && saved.y > 0 ? saved : null;

  /**
   * Jumps straight back to the saved coordinate — no scroll through the page
   * in between. A page that has since grown shorter stops at its end.
   */
  const resume = useCallback((): boolean => {
    if (!last) return false;
    window.scrollTo({ top: last.y, behavior: "instant" });
    return true;
  }, [last]);

  return { last, resume };
}
