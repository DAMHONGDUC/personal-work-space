"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import {
  parsePosition,
  readStoredPosition,
  writePosition,
  type ReadingPosition,
} from "@/lib/docs/reading-position";

/** Line under the sticky header where a heading counts as reached, as in useActiveSection. */
const HEADER_LINE = 120;

/** Wait this long after the last scroll before saving, so a scroll saves once. */
const SAVE_DELAY_MS = 400;

/**
 * What was stored when the guide was opened, read once per visit. Later saves
 * must not change it: the offer is to go back to where the reader was when
 * they arrived, not to where they are now.
 */
const arrival = new Map<string, string | null>();

const subscribe = () => () => {};

/** Where the reader is now: the last section whose heading passed the line, and how far into it. */
function measure(sectionIds: string[]): ReadingPosition | null {
  let current: HTMLElement | null = null;

  for (const id of sectionIds) {
    const element = document.getElementById(id);
    if (element && element.getBoundingClientRect().top <= HEADER_LINE) current = element;
  }
  if (!current) return null;

  const doc = document.documentElement;
  return {
    section: current.id,
    offset: Math.max(0, Math.round(HEADER_LINE - current.getBoundingClientRect().top)),
    done: window.scrollY + window.innerHeight >= doc.scrollHeight - 2,
  };
}

/**
 * Remembers where the reader is in a guide, to the pixel within its section.
 *
 * Saves on scroll and when the page is left. Returns `last`, the place found
 * on arrival — set for the whole visit, `null` at the very top — and
 * `resume`, which jumps straight back to it.
 */
export function useReadingPosition(slug: string, sectionIds: string[]) {
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      if (!arrival.has(slug)) arrival.set(slug, readStoredPosition(slug));
      return arrival.get(slug) ?? null;
    },
    () => null,
  );
  const saved = useMemo(() => parsePosition(raw), [raw]);

  // Depend on the joined key so a new array with the same ids does not re-run.
  const key = sectionIds.join("|");

  useEffect(() => {
    const ids = key ? key.split("|") : [];
    let timer = 0;

    const save = () => {
      const now = measure(ids);
      if (!now) return;
      writePosition(slug, now);
    };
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
  }, [slug, key]);

  // Anywhere past the very top of the guide is a place worth going back to.
  const index = saved ? sectionIds.indexOf(saved.section) : -1;
  const last = saved && index >= 0 && (index > 0 || saved.offset > 0) ? saved : null;

  /**
   * Jumps straight back to the saved place, to the pixel — no scroll through
   * the page in between.
   */
  const resume = useCallback((): boolean => {
    if (!saved) return false;
    const section = document.getElementById(saved.section);
    if (!section) return false;
    // Put the section's top back where it was: `offset` above the line.
    const top = section.getBoundingClientRect().top;
    window.scrollBy({ top: top - (HEADER_LINE - saved.offset), behavior: "instant" });
    return true;
  }, [saved]);

  return { last, resume };
}
