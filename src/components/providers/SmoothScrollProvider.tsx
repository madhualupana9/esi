"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { resolveMotionTier, type MotionReason, type MotionTier } from "@/lib/motion";

type ScrollSnapshot = { scroll: number; velocity: number };
type SmoothScrollController = {
  isReady: boolean;
  reducedMotion: boolean;
  forcedMotion: boolean;
  motionTier: MotionTier;
  motionReason: MotionReason;
  setAnimationFailed: () => void;
  snapshot: () => ScrollSnapshot;
  scrollTo: (target: string | number | HTMLElement) => void;
};
type MotionPreference = { ready: boolean; reduced: boolean; forced: boolean; reason: MotionReason };

const initialPreference: MotionPreference = { ready: false, reduced: false, forced: false, reason: "default" };
const SmoothScrollContext = createContext<SmoothScrollController>({
  isReady: false,
  reducedMotion: false,
  forcedMotion: false,
  motionTier: "full",
  motionReason: "default",
  setAnimationFailed: () => undefined,
  snapshot: () => ({ scroll: 0, velocity: 0 }),
  scrollTo: () => undefined,
});

export function useLenis() {
  return useContext(SmoothScrollContext);
}

export function useMotionTier() {
  const { motionTier, motionReason } = useLenis();
  return { tier: motionTier, reason: motionReason };
}

export function SmoothScrollProvider({ children }: Readonly<{ children: ReactNode }>) {
  const lenisRef = useRef<Lenis | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const snapshotRef = useRef<ScrollSnapshot>({ scroll: 0, velocity: 0 });
  const [preference, setPreference] = useState(initialPreference);
  const [animationFailed, setAnimationFailed] = useState(false);
  const motionTier = resolveMotionTier(preference.reduced, preference.forced, animationFailed);
  const reducedMotion = motionTier !== "full";
  const setAnimationFailedOnce = useCallback(() => setAnimationFailed(true), []);

  const scrollTo = useCallback((target: string | number | HTMLElement) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        offset: -88,
        duration: reducedMotion ? 0 : 1.3,
        easing: (progress) => 1 - Math.pow(1 - progress, 4),
      });
      return;
    }
    const element = typeof target === "string" ? document.querySelector(target) : typeof target === "number" ? null : target;
    if (typeof target === "number") window.scrollTo({ top: target, behavior: "auto" });
    else element?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [reducedMotion]);

  const snapshot = useCallback(() => snapshotRef.current, []);
  const controller = useMemo<SmoothScrollController>(() => ({
    isReady: preference.ready,
    reducedMotion,
    forcedMotion: preference.forced,
    motionTier,
    motionReason: animationFailed ? "animation-error" : preference.reason,
    setAnimationFailed: setAnimationFailedOnce,
    snapshot,
    scrollTo,
  }), [animationFailed, motionTier, preference.forced, preference.ready, preference.reason, reducedMotion, setAnimationFailedOnce, snapshot, scrollTo]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const readPreference = () => {
      let storedOverride = false;
      try {
        storedOverride = window.localStorage.getItem("forceMotion") === "1";
      } catch {}
      const motionOverride = new URLSearchParams(window.location.search).get("motion");
      const queryOverride = motionOverride === "on";
      const queryLite = motionOverride === "lite";
      const forced = queryOverride || storedOverride;
      const reason: MotionReason = queryOverride ? "query-override" : queryLite ? "query-lite" : storedOverride ? "storage-override" : media.matches ? "os-reduce" : "default";
      setPreference({ ready: true, reduced: media.matches || queryLite, forced, reason });
      if (process.env.NODE_ENV === "development" && !forced) console.info(`Motion tier: ${media.matches || queryLite ? `lite (${reason})` : `full (${reason})`}`);
    };
    readPreference();
    media.addEventListener("change", readPreference);
    window.addEventListener("storage", readPreference);
    return () => {
      media.removeEventListener("change", readPreference);
      window.removeEventListener("storage", readPreference);
    };
  }, []);

  useEffect(() => {
    if (!preference.ready || motionTier === "none") return;

    const instance = new Lenis({
      lerp: motionTier === "lite" ? 1 : 0.085,
      wheelMultiplier: 1,
      smoothWheel: motionTier === "full",
      syncTouch: false,
      anchors: false,
    });
    const onScroll = (event: { scroll: number; velocity: number }) => {
      snapshotRef.current = { scroll: event.scroll, velocity: event.velocity };
      ScrollTrigger.update();
    };
    const onFrame = (time: number) => instance.raf(time * 1000);
    const refresh = () => ScrollTrigger.refresh();
    const progressTween = progressRef.current && motionTier === "full"
      ? gsap.to(progressRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: document.documentElement, start: 0, end: "max", scrub: 0.35 },
        })
      : null;

    instance.on("scroll", onScroll);
    gsap.ticker.add(onFrame);
    gsap.ticker.lagSmoothing(0);
    window.addEventListener("load", refresh);
    window.addEventListener("resize", refresh, { passive: true });
    void document.fonts.ready.then(refresh);
    lenisRef.current = instance;

    return () => {
      window.removeEventListener("load", refresh);
      window.removeEventListener("resize", refresh);
      instance.off("scroll", onScroll);
      gsap.ticker.remove(onFrame);
      progressTween?.scrollTrigger?.kill();
      progressTween?.kill();
      instance.destroy();
      lenisRef.current = null;
    };
  }, [motionTier, preference.ready]);

  useEffect(() => {
    document.documentElement.dataset.motionMode = motionTier;
    document.documentElement.dataset.motionReason = animationFailed ? "animation-error" : preference.reason;
  }, [animationFailed, motionTier, preference.reason]);

  return (
    <SmoothScrollContext.Provider value={controller}>
      <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
      {children}
    </SmoothScrollContext.Provider>
  );
}
