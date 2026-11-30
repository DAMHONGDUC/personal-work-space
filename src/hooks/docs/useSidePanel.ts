"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "docs-side-panel";
const COLLAPSED = "collapsed";

/** Subscribers in this tab, so every page's panel moves together. */
const listeners = new Set<() => void>();
/** This tab's choice, so a toggle works even where storage is blocked. */
let chosen: boolean | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readCollapsed(): boolean {
  if (chosen !== null) return chosen;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === COLLAPSED;
  } catch {
    // Storage blocked (a private window): the panel simply starts open.
    return false;
  }
}

/**
 * Whether a guide's side panel is folded away, remembered across pages and
 * visits like the language. The prerendered HTML has it open; a reader who
 * folded it gets it folded on the first render in the browser.
 */
export function useSidePanel(): [collapsed: boolean, setCollapsed: (next: boolean) => void] {
  const collapsed = useSyncExternalStore(subscribe, readCollapsed, () => false);

  const setCollapsed = useCallback((next: boolean) => {
    chosen = next;
    try {
      if (next) window.localStorage.setItem(STORAGE_KEY, COLLAPSED);
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Not remembered across visits; this tab still follows `chosen`.
    }
    for (const listener of listeners) listener();
  }, []);

  return [collapsed, setCollapsed];
}
