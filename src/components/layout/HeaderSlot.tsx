"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { HEADER_SLOTS, type HeaderSide } from "@/lib/layout/header-slots";

const noSubscription = () => () => {};

/**
 * Puts a page's content into the site header (a guide's title on the left,
 * its controls on the right): the header is the layout's, drawn once for
 * every page, so a page reaches it through a portal. Nothing is drawn on the
 * server or where the header has no such slot.
 */
export function HeaderSlot({ side, children }: { side: HeaderSide; children: React.ReactNode }) {
  const slot = useSyncExternalStore(
    noSubscription,
    () => document.getElementById(HEADER_SLOTS[side]),
    () => null,
  );

  return slot ? createPortal(children, slot) : null;
}
