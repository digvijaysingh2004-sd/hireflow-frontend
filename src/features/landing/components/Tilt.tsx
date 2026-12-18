import React from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

const SPRING = { stiffness: 200, damping: 18 };

interface TiltProps {
  children: React.ReactNode;
  className?: string;
  /** Largest angle in degrees. */
  strength?: number;
}

/** Turns its content in 3D towards the mouse, with a light that follows it. */
export const Tilt: React.FC<TiltProps> = ({ children, className = '', strength = 12 }) => {
  const reduced = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), SPRING);
  const rotateY = useSpring(useMotionValue(0), SPRING);
  const lightX = useMotionValue(50);
  const lightY = useMotionValue(50);
  const light = useMotionTemplate`radial-gradient(circle at ${lightX}% ${lightY}%, rgb(255 154 69 / 0.32), transparent 55%)`;

  return (
    <motion.div
      className={`group/tilt relative ${className}`}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== 'mouse') return;
        const box = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - box.left) / box.width;
        const py = (e.clientY - box.top) / box.height;
        rotateY.set((px - 0.5) * strength);
        rotateX.set((0.5 - py) * strength);
        lightX.set(px * 100);
        lightY.set(py * 100);
      }}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
    >
      {children}
      <motion.div
        aria-hidden="true"
        style={{ background: light }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
      />
    </motion.div>
  );
};
