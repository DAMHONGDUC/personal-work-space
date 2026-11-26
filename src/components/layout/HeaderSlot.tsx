"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/** The id of the place in the site header a page may fill, before the brand. */
export const HEADER_SLOT_ID = "site-header-slot";

const noSubscription = () => () => {};

/**
 * Puts a page's control into the site header (a guide's side panel toggle):
 * the header is the layout's, drawn once for every page, so a page reaches it
 * through a portal. Nothing is drawn on the server or where the header has no
 * slot.
 */
export function HeaderSlot({ children }: { children: React.ReactNode }) {
  const slot = useSyncExternalStore(
    noSubscription,
    () => document.getElementById(HEADER_SLOT_ID),
    () => null,
  );

  return slot ? createPortal(children, slot) : null;
}
