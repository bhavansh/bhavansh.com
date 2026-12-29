const THEME_KEY = "theme";
const LIGHT = "light";
const DARK = "dark";
const TOGGLE_SELECTOR = "[data-theme-toggle], #theme-btn";
const ANIMATE_CLASS = "is-toggling";

function getPreferredTheme(): string {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored) return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? DARK
    : LIGHT;
}

// Reuse the value already set by the inline FOUC-prevention script if available.
let themeValue: string =
  (window as unknown as { __theme?: { value: string } }).__theme?.value ??
  getPreferredTheme();

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function persist(): void {
  localStorage.setItem(THEME_KEY, themeValue);
  reflect();
}

function reflect(): void {
  const root = document.firstElementChild;
  root?.setAttribute("data-theme", themeValue);
  root?.classList.toggle("dark", themeValue === DARK);

  const label =
    themeValue === DARK ? "Switch to light theme" : "Switch to dark theme";
  // Only the moon/sun ThemeToggle switches the theme; the logo is a toy
  // (scripts/logo.ts).
  document.querySelectorAll(TOGGLE_SELECTOR).forEach(el => {
    el.setAttribute("aria-label", label);
  });

  // Fill <meta name="theme-color"> with the computed background colour so
  // Android's browser chrome matches the page background.
  const bg = window.getComputedStyle(document.body).backgroundColor;
  document
    .querySelector("meta[name='theme-color']")
    ?.setAttribute("content", bg);
}

// Small playful animation on the clicked toggle (icon spin, see global.css). Skipped entirely under reduced motion.
function animate(el: HTMLElement): void {
  if (reducedMotion.matches) return;
  el.classList.remove(ANIMATE_CLASS);
  // Force a reflow so the animation restarts on rapid clicks.
  void el.offsetWidth;
  el.classList.add(ANIMATE_CLASS);
  window.setTimeout(() => el.classList.remove(ANIMATE_CLASS), 600);
}

function onToggleClick(event: Event): void {
  themeValue = themeValue === LIGHT ? DARK : LIGHT;
  persist();
  animate(event.currentTarget as HTMLElement);
}

function setup(): void {
  reflect();
  document.querySelectorAll<HTMLElement>(TOGGLE_SELECTOR).forEach(el => {
    // Elements kept across view transitions (transition:persist) must not
    // get a second listener.
    if (el.dataset.themeBound === "true") return;
    el.dataset.themeBound = "true";
    el.addEventListener("click", onToggleClick);
  });
}

setup();

// Re-run after View Transitions navigation.
document.addEventListener("astro:after-swap", setup);

// Carry the theme-color value across View Transitions to prevent the
// Android navigation bar from flashing during page transitions.
document.addEventListener("astro:before-swap", event => {
  const color = document
    .querySelector("meta[name='theme-color']")
    ?.getAttribute("content");
  if (color) {
    (event as { newDocument: Document }).newDocument
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", color);
  }
});

// Sync with OS-level dark/light preference changes.
window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", ({ matches }) => {
    themeValue = matches ? DARK : LIGHT;
    persist();
  });
