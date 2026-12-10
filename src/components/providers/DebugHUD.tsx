"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useLenis } from "./SmoothScrollProvider";

type DebugSnapshot = {
  lenis: boolean;
  scrollY: number;
  scrollTriggers: number;
  canvasCount: number;
  motion: "full" | "reduced";
  heroFallback: boolean;
};

declare global {
  interface Window {
    __debug?: () => DebugSnapshot;
  }
}

export function DebugHUD() {
  const { isReady, reducedMotion, forcedMotion, snapshot } = useLenis();
  const [metrics, setMetrics] = useState<DebugSnapshot | null>(null);
  const metricsRef = useRef<DebugSnapshot | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const update = () => {
      const next: DebugSnapshot = {
        lenis: isReady && document.documentElement.classList.contains("lenis"),
        scrollY: Math.round(snapshot().scroll),
        scrollTriggers: ScrollTrigger.getAll().length,
        canvasCount: document.querySelectorAll("canvas").length,
        motion: reducedMotion && !forcedMotion ? "reduced" : "full",
        heroFallback: Boolean(document.querySelector(".hero-scene .scene-fallback")),
      };
      metricsRef.current = next;
      setMetrics(next);
    };

    update();
    const timer = window.setInterval(update, 350);
    window.__debug = () => metricsRef.current ?? {
      lenis: false,
      scrollY: 0,
      scrollTriggers: 0,
      canvasCount: 0,
      motion: "reduced",
      heroFallback: false,
    };

    return () => {
      window.clearInterval(timer);
      delete window.__debug;
    };
  }, [forcedMotion, isReady, reducedMotion, snapshot]);

  if (process.env.NODE_ENV !== "development" || !metrics) return null;

  return (
    <aside className="debug-hud" aria-label="Animation runtime diagnostics" aria-live="polite">
      <span>Lenis: {metrics.lenis ? "on" : "off"}</span>
      <span>Y: {metrics.scrollY}</span>
      <span>Triggers: {metrics.scrollTriggers}</span>
      <span>Canvas: {metrics.canvasCount}</span>
      <span>Motion: {metrics.motion}</span>
    </aside>
  );
}
