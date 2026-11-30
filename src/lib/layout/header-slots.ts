/**
 * The ids of the two places in the site header a page may fill: `start`
 * before the brand on the left, `end` before the nav on the right.
 *
 * A plain module, not the client `HeaderSlot`, because the server-rendered
 * header reads them too: a value exported from a client module reaches a
 * server component as a reference, not as the value.
 */
export const HEADER_SLOTS = { start: "site-header-start", end: "site-header-end" } as const;

export type HeaderSide = keyof typeof HEADER_SLOTS;
