"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from "framer-motion";
import type { PointerEvent, ReactNode } from "react";

type TiltCardProps = {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  "aria-label"?: string;
};

export function TiltCard({ children, className = "", onClick, ...props }: TiltCardProps) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const reducedMotion = useReducedMotion();
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [8, -8]), {
    stiffness: 180,
    damping: 22,
    mass: 0.7
  });
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [-8, 8]), {
    stiffness: 180,
    damping: 22,
    mass: 0.7
  });

  function updateTilt(event: PointerEvent<HTMLButtonElement>) {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5);
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5);
  }

  function resetTilt() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div className="w-full" style={{ perspective: 1100 }}>
      <motion.button
        type="button"
        onClick={onClick}
        onPointerMove={updateTilt}
        onPointerLeave={resetTilt}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileHover={reducedMotion ? undefined : { scale: 1.015 }}
        whileTap={reducedMotion ? undefined : { scale: 0.99 }}
        className={`group block h-full w-full rounded-[1.4rem] border border-line bg-white text-left shadow-[0_8px_30px_rgba(17,24,39,0.045)] transition-shadow duration-500 hover:shadow-[0_24px_70px_rgba(17,24,39,0.13)] ${className}`}
        {...props}
      >
        {children}
      </motion.button>
    </div>
  );
}
