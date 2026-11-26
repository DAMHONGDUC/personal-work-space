/**
 * What the page plays when the reader jumps back to where they stopped
 * ("Continue reading"): the jump itself is instant, so the body fades up as
 * if it had just opened there, and the section landed in glows once in the
 * accent so the eye finds its place. Nothing plays under reduced motion.
 */
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"; // --pf-ease
const BODY_MS = 450;
const GLOW_MS = 1600;

export function playArrival(body: HTMLElement | null, section: HTMLElement | null, tint: string) {
  if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  body?.animate?.(
    [
      { opacity: 0, translate: "0 0.5rem" },
      { opacity: 1, translate: "0 0" },
    ],
    { duration: BODY_MS, easing: EASE },
  );
  section?.animate?.(
    [
      { backgroundColor: tint, boxShadow: `0 0 0 0.75rem ${tint}` },
      { backgroundColor: tint, boxShadow: `0 0 0 0.75rem ${tint}`, offset: 0.35 },
      { backgroundColor: "transparent", boxShadow: "0 0 0 0.75rem transparent" },
    ],
    { duration: GLOW_MS, easing: "ease-out" },
  );
}
