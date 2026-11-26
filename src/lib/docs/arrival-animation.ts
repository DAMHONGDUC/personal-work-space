/**
 * What the page plays when the reader jumps back to where they stopped
 * ("Continue reading"): the jump itself is instant, so the body fades up as
 * if it had just opened there. Nothing plays under reduced motion.
 */
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"; // --pf-ease
const BODY_MS = 450;

export function playArrival(body: HTMLElement | null) {
  if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  body?.animate?.(
    [
      { opacity: 0, translate: "0 0.5rem" },
      { opacity: 1, translate: "0 0" },
    ],
    { duration: BODY_MS, easing: EASE },
  );
}
