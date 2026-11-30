/**
 * Formatting shared across scopes: dates (dd/mm/yyyy) for every page,
 * names for the portfolio and the CV's cover letter.
 *
 * It lives on its own rather than in a loader because the guides render inside a
 * client component — importing it from `@/lib/apps` would drag `node:fs` into
 * the browser bundle.
 */
export function formatDate(value: string): string {
  // Every date on the site reads dd/mm/yyyy. Rebuilt from the ISO string
  // itself rather than a Date, so no time zone can shift it by a day.
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    throw new Error(`formatDate expects an ISO date (yyyy-mm-dd), got "${value}"`);
  }

  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

/** `DAM HONG DUC` -> `Dam Hong Duc`. */
export function titleCase(text: string): string {
  return text.toLowerCase().replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
}
