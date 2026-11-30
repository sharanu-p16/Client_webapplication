/**
 * Smoothly scroll to a DOM element or CSS selector, delegating to Lenis when active
 * so anchor navigation stays in sync with smooth wheel scrolling.
 */
export function scrollToSection(targetOrSelector) {
  const el =
    typeof targetOrSelector === "string"
      ? document.querySelector(targetOrSelector)
      : targetOrSelector;

  if (!el) return;

  if (typeof window !== "undefined" && window.__lenis) {
    window.__lenis.scrollTo(el, { duration: 0.55 });
    return;
  }

  el.scrollIntoView({ behavior: "smooth", block: "start" });
}