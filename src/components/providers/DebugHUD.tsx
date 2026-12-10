"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useLenis } from "./SmoothScrollProvider";
import type { MotionTier } from "@/lib/motion";

type DebugSnapshot = {
  lenis: boolean;
  lenisScroll: number;
  scrollTriggers: number;
  canvasCount: number;
  motionTier: MotionTier;
  heroFallback: boolean;
};

declare global {
  interface Window {
    __debug?: DebugSnapshot;
  }
}

export function DebugHUD() {
  const { isReady, motionTier, snapshot } = useLenis();
  const [metrics, setMetrics] = useState<DebugSnapshot | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const debugEnabled = process.env.NODE_ENV === "development" || params.get("motion") === "on" || params.get("debug") === "1";
    if (!debugEnabled) return;

    const update = () => {
      const next: DebugSnapshot = {
        lenis: isReady && document.documentElement.classList.contains("lenis"),
        lenisScroll: Math.round(snapshot().scroll),
        scrollTriggers: ScrollTrigger.getAll().length,
        canvasCount: document.querySelectorAll("canvas").length,
        motionTier,
        heroFallback: Boolean(document.querySelector(".hero-scene .scene-fallback")),
      };
      window.__debug = next;
      if (process.env.NODE_ENV === "development") setMetrics(next);
    };

    update();
    const timer = window.setInterval(update, 350);

    return () => {
      window.clearInterval(timer);
      delete window.__debug;
    };
  }, [isReady, motionTier, snapshot]);

  if (process.env.NODE_ENV !== "development" || !metrics) return null;

  return (
    <aside className="debug-hud" aria-label="Animation runtime diagnostics" aria-live="polite">
      <span>Lenis: {metrics.lenis ? "on" : "off"}</span>
      <span>Y: {metrics.lenisScroll}</span>
      <span>Triggers: {metrics.scrollTriggers}</span>
      <span>Canvas: {metrics.canvasCount}</span>
      <span>Motion: {metrics.motionTier}</span>
    </aside>
  );
}
