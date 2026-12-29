/**
 * The monogram logo is a small toy: each click flips it between straight and
 * tilted (-12deg), with a springy wobble and a little press bounce (CSS in
 * global.css). The state lives in sessionStorage so it survives view
 * transitions and reloads within the tab. Under reduced motion the state
 * still switches, just without any animation.
 */
const KEY = "logo-tilted";
const SELECTOR = "[data-logo-tilt]";
const ANIM_CLASSES = ["is-tilting-in", "is-tilting-out"] as const;

const logoReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function readTilted(): boolean {
  try {
    return sessionStorage.getItem(KEY) === "true";
  } catch {
    return false;
  }
}

function writeTilted(value: boolean): void {
  try {
    sessionStorage.setItem(KEY, String(value));
  } catch {
    // Storage unavailable: the tilt simply won't carry across pages.
  }
}

function apply(tilted: boolean): void {
  document.querySelectorAll<HTMLElement>(SELECTOR).forEach(el => {
    el.setAttribute("aria-pressed", String(tilted));
  });
}

function onClick(event: Event): void {
  const el = event.currentTarget as HTMLElement;
  const tilted = el.getAttribute("aria-pressed") !== "true";
  writeTilted(tilted);
  apply(tilted);

  if (logoReducedMotion.matches) return;
  el.classList.remove(...ANIM_CLASSES);
  // Force a reflow so the wobble restarts on rapid clicks.
  void el.offsetWidth;
  el.classList.add(tilted ? "is-tilting-in" : "is-tilting-out");
}

function onAnimationEnd(event: AnimationEvent): void {
  if (!event.animationName.startsWith("logo-")) return;
  (event.currentTarget as HTMLElement).classList.remove(...ANIM_CLASSES);
}

function bind(): void {
  apply(readTilted());
  document.querySelectorAll<HTMLElement>(SELECTOR).forEach(el => {
    if (el.dataset.logoBound === "true") return;
    el.dataset.logoBound = "true";
    el.addEventListener("click", onClick);
    el.addEventListener("animationend", onAnimationEnd);
  });
}

bind();
// Re-apply the saved state on the new page before it paints, then bind.
document.addEventListener("astro:after-swap", () => apply(readTilted()));
document.addEventListener("astro:page-load", bind);

// Make this file a module so its names stay out of the global scope.
export {};
