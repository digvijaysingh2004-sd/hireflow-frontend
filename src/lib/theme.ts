import { useSyncExternalStore } from 'react';

const KEY = 'hireflow_theme';
const PAGE_COLOR = { light: '#ded5c8', dark: '#0b0e12' };
const listeners = new Set<() => void>();

// index.html sets the class before the first paint, so the page never flashes in the other theme
const isDark = () => document.documentElement.classList.contains('dark');

const apply = (dark: boolean) => {
  document.documentElement.classList.toggle('dark', dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? PAGE_COLOR.dark : PAGE_COLOR.light);
  try {
    localStorage.setItem(KEY, dark ? 'dark' : 'light');
  } catch {
    // Storage is blocked: the choice then lasts until the page is closed
  }
  listeners.forEach((listener) => listener());
};

/** Switches between light and dark. The new theme grows as a circle from the given point. */
export const toggleTheme = (x: number, y: number) => {
  const next = !isDark();
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !('startViewTransition' in document)) {
    apply(next);
    return;
  }
  const transition = document.startViewTransition(() => apply(next));
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  transition.ready
    .then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' }
      )
    )
    // The browser skips the animation when another one starts; the theme itself has changed
    .catch(() => undefined);
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useIsDark = () => useSyncExternalStore(subscribe, isDark);
