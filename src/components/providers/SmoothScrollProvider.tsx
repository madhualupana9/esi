"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type ScrollSnapshot = { scroll: number; velocity: number };
type SmoothScrollController = {
  isReady: boolean;
  reducedMotion: boolean;
  forcedMotion: boolean;
  snapshot: () => ScrollSnapshot;
  scrollTo: (target: string | number | HTMLElement) => void;
};

type MotionPreference = { ready: boolean; reduced: boolean; forced: boolean };

const initialPreference: MotionPreference = { ready: false, reduced: false, forced: false };
const SmoothScrollContext = createContext<SmoothScrollController>({
  isReady: false,
  reducedMotion: false,
  forcedMotion: false,
  snapshot: () => ({ scroll: 0, velocity: 0 }),
  scrollTo: () => undefined,
});

export function useLenis() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: Readonly<{ children: ReactNode }>) {
  const lenisRef = useRef<Lenis | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const snapshotRef = useRef<ScrollSnapshot>({ scroll: 0, velocity: 0 });
  const [preference, setPreference] = useState(initialPreference);
  const isReady = preference.ready;
  const reducedMotion = preference.reduced && !preference.forced;

  const scrollTo = useCallback((target: string | number | HTMLElement) => {
    lenisRef.current?.scrollTo(target, {
      offset: -88,
      duration: reducedMotion ? 0.25 : 1.3,
      easing: (progress) => 1 - Math.pow(1 - progress, 4),
    });
  }, [reducedMotion]);

  const snapshot = useCallback(() => snapshotRef.current, []);
  const controller = useMemo<SmoothScrollController>(() => ({
    isReady,
    reducedMotion,
    forcedMotion: preference.forced,
    snapshot,
    scrollTo,
  }), [isReady, preference.forced, reducedMotion, snapshot, scrollTo]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const readPreference = () => {
      const queryOverride = new URLSearchParams(window.location.search).get("motion") === "on";
      const storageOverride = window.localStorage.getItem("forceMotion") === "1";
      const forced = process.env.NODE_ENV === "development" && (queryOverride || storageOverride);
      setPreference({ ready: true, reduced: media.matches, forced });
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
    if (!preference.ready) return;

    const instance = new Lenis({
      lerp: reducedMotion ? 1 : 0.085,
      wheelMultiplier: 1,
      smoothWheel: !reducedMotion,
      syncTouch: false,
      anchors: false,
    });
    const onScroll = (event: { scroll: number; velocity: number }) => {
      snapshotRef.current = { scroll: event.scroll, velocity: event.velocity };
      ScrollTrigger.update();
    };
    const onFrame = (time: number) => instance.raf(time * 1000);
    const refresh = () => ScrollTrigger.refresh();
    const progressTween = progressRef.current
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
    document.fonts.ready.then(refresh);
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
  }, [preference.ready, reducedMotion]);

  useEffect(() => {
    document.documentElement.dataset.motionMode = reducedMotion ? "reduced" : "full";
  }, [reducedMotion]);

  return (
    <SmoothScrollContext.Provider value={controller}>
      <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
      {children}
    </SmoothScrollContext.Provider>
  );
}
