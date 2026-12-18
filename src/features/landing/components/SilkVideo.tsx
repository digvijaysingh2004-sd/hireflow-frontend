import React, { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

/** Decorative saffron silk that moves only while it is on screen. Fills its positioned parent. */
export const SilkVideo: React.FC = () => {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (inView && !reduced) ref.current?.play()?.catch(() => undefined);
    else ref.current?.pause();
  }, [inView, reduced]);

  return (
    <video
      ref={ref}
      aria-hidden="true"
      tabIndex={-1}
      src="/media/silk.mp4"
      poster="/media/silk-poster.webp"
      muted
      loop
      playsInline
      preload="metadata"
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
};
