"use client";

import { useRef, type ComponentPropsWithoutRef, type PointerEvent } from "react";
import { useMotionValue, useMotionValueEvent, useSpring } from "motion/react";

type GlassCardProps = ComponentPropsWithoutRef<"div">;

export function GlassCard({ className = "", children, ...props }: GlassCardProps) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const pointerX = useSpring(useMotionValue(0), { stiffness: 240, damping: 32 });
  const pointerY = useSpring(useMotionValue(0), { stiffness: 240, damping: 32 });

  useMotionValueEvent(pointerX, "change", (value) => surfaceRef.current?.style.setProperty("--glass-x", `${value}px`));
  useMotionValueEvent(pointerY, "change", (value) => surfaceRef.current?.style.setProperty("--glass-y", `${value}px`));

  return (
    <div
      {...props}
      ref={surfaceRef}
      className={`glass ${className}`.trim()}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        pointerX.set(event.clientX - bounds.left);
        pointerY.set(event.clientY - bounds.top);
      }}
      onPointerLeave={() => {
        pointerX.set(0);
        pointerY.set(0);
      }}
    >
      {children}
    </div>
  );
}
