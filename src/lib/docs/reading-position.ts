/**
 * Where a reader left a guide, kept in their own browser.
 *
 * Stored per guide as the exact scroll coordinate they stopped at, so going
 * back lands on that very line, not at the top of its section. Only this
 * browser ever sees it — the site is static and sends it nowhere.
 */

export type ReadingPosition = {
  /** How far down the page the reader had scrolled, in pixels. */
  y: number;
};

const key = (slug: string) => `docs-position:${slug}`;

/** The raw stored value, or null when there is none or storage is unavailable. */
export function readStoredPosition(slug: string): string | null {
  try {
    return window.localStorage.getItem(key(slug));
  } catch {
    // Safari in private mode throws; the feature is simply off there.
    return null;
  }
}

/**
 * A stored value, checked; anything malformed — including a position saved
 * by section before coordinates were kept — reads as nothing saved.
 */
export function parsePosition(raw: string | null): ReadingPosition | null {
  if (!raw) return null;

  try {
    const value = JSON.parse(raw) as Partial<ReadingPosition>;
    if (typeof value.y !== "number" || !Number.isFinite(value.y)) return null;
    return { y: Math.max(0, Math.round(value.y)) };
  } catch {
    return null;
  }
}

export function writePosition(slug: string, position: ReadingPosition) {
  try {
    window.localStorage.setItem(key(slug), JSON.stringify(position));
  } catch {
    /* see readStoredPosition */
  }
}
