"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useLenis } from "./SmoothScrollProvider";
import type { MotionTier } from "@/lib/motion";
import { heroDebug, heroState, type HeroRect } from "@/lib/hero-state";

type DebugSnapshot = {
  lenis: boolean;
  lenisScroll: number;
  scrollTriggers: number;
  canvasCount: number;
  motionTier: MotionTier;
  motionReason: string;
  heroFallback: boolean;
  heroCanvas: boolean;
  heroTier: "high" | "medium" | "low" | "fallback";
  heroTemp: number;
  heroFlow: number;
  heroFps: number;
  heroPaused: boolean;
  acDisplay: number;
  acTarget: number;
  acCounting: boolean;
  airflowCoverage: number;
  stageGradient: number;
  acRect: HeroRect | null;
  acDisplayRect: HeroRect | null;
};

declare global {
  interface Window {
    __debug?: DebugSnapshot;
  }
}

export function DebugHUD() {
  const { isReady, motionTier, motionReason, snapshot } = useLenis();
  const [metrics, setMetrics] = useState<DebugSnapshot | null>(null);
  const [expanded, setExpanded] = useState(false);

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
        motionReason,
        heroFallback: Boolean(document.querySelector(".hero-scene .scene-fallback")),
        acDisplay: heroState.displayTemp,
        acTarget: heroState.targetTemp,
        acCounting: heroState.displayTemp !== heroState.targetTemp,
        airflowCoverage: heroDebug.airflowCoverage,
        stageGradient: heroState.temp,
        acRect: heroDebug.acRect,
        acDisplayRect: heroDebug.acDisplayRect,
        heroCanvas: heroDebug.canvas,
        heroTier: heroDebug.tier,
        heroTemp: Math.round(heroState.temp * 100) / 100,
        heroFlow: Math.round(heroState.flow * 100) / 100,
        heroFps: heroDebug.fps,
        heroPaused: heroDebug.paused,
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
  }, [isReady, motionReason, motionTier, snapshot]);

  if (process.env.NODE_ENV !== "development" || !metrics) return null;

  return (
    <aside className={`debug-hud${expanded ? " is-expanded" : ""}`} aria-label="Animation runtime diagnostics">
      <button type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
        Motion: {metrics.motionTier} · Hero: {metrics.heroTier} · FPS: {metrics.heroFps}
      </button>
      {expanded && <div className="debug-hud-details">
        <span>Lenis: {metrics.lenis ? "on" : "off"}</span>
        <span>Y: {metrics.lenisScroll}</span>
        <span>Triggers: {metrics.scrollTriggers}</span>
        <span>Canvas: {metrics.canvasCount}</span>
        <span>Motion: {metrics.motionTier} ({metrics.motionReason})</span>
        <span>Hero: {metrics.heroTier}</span>
        <span>Temp: {metrics.heroTemp}</span>
        <span>Flow: {metrics.heroFlow}</span>
        <span>FPS avg: {metrics.heroFps}</span>
        <span>AC: {metrics.acDisplay} → {metrics.acTarget} ({metrics.acCounting ? "counting" : "steady"})</span>
        <span>Air coverage: {metrics.airflowCoverage}%</span>
        <span>Stage temp: {metrics.stageGradient}</span>
        <span>Paused: {metrics.heroPaused ? "yes" : "no"}</span>
      </div>}
    </aside>
  );
}
