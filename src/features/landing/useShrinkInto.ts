import { RefObject, useEffect, useLayoutEffect, useState } from 'react';
import { MotionValue, useMotionValue, useTransform } from 'motion/react';

/** True on screens of at least `px` pixels width. */
export const useWideScreen = (px = 1024) => {
  const query = `(min-width: ${px}px)`;
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches);
  useEffect(() => {
    const list = window.matchMedia?.(query);
    if (!list) return;
    const onChange = () => setWide(list.matches);
    onChange();
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);
  return wide;
};

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * Position and size for a layer that starts by filling `screen` (less `inset` pixels on each side)
 * and, as `progress` goes from 0 to 1, shrinks into the place of `slot`.
 */
export const useShrinkInto = (
  screen: RefObject<HTMLElement | null>,
  slot: RefObject<HTMLElement | null>,
  progress: MotionValue<number>,
  inset = 12,
  enabled = true
) => {
  const from = useMotionValue<Rect | null>(null);
  const to = useMotionValue<Rect | null>(null);

  useLayoutEffect(() => {
    const screenEl = screen.current;
    const slotEl = slot.current;
    if (!enabled || !screenEl || !slotEl) return;
    const measure = () => {
      const s = screenEl.getBoundingClientRect();
      const c = slotEl.getBoundingClientRect();
      from.set({ top: inset, left: inset, width: s.width - inset * 2, height: s.height - inset * 2 });
      to.set({ top: c.top - s.top, left: c.left - s.left, width: c.width, height: c.height });
    };
    measure();
    void document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(screenEl);
    observer.observe(slotEl);
    return () => observer.disconnect();
  }, [screen, slot, from, to, inset, enabled]);

  const pick = (key: keyof Rect) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useTransform(() => {
      // All three are read before any early return, so the layer follows each of them
      const a = from.get();
      const b = to.get();
      const t = progress.get();
      if (!a || !b) return 0;
      return a[key] + (b[key] - a[key]) * t;
    });

  return { top: pick('top'), left: pick('left'), width: pick('width'), height: pick('height') };
};

/**
 * Like motion's `useScroll` with the offsets ['start end', 'end end'], but measured again on every
 * scroll. The footer needs this: the page above it grows after loading, and a cached position
 * would stop the progress short of 1.
 */
export const useEndProgress = (target: RefObject<HTMLElement | null>) => {
  const progress = useMotionValue(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = target.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const passed = window.innerHeight - box.top;
      progress.set(Math.min(1, Math.max(0, passed / box.height)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [target, progress]);
  return progress;
};
