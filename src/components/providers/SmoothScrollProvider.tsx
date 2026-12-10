"use client";

import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type SmoothScrollController = { scrollTo: (target: string | number) => void };

const SmoothScrollContext = createContext<SmoothScrollController>({ scrollTo: () => undefined });

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: Readonly<{ children: ReactNode }>) {
  const lenisRef = useRef<Lenis | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const controller = useMemo<SmoothScrollController>(() => ({
    scrollTo: (target) => lenisRef.current?.scrollTo(target, { offset: -76 }),
  }), []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const instance = new Lenis({
      lerp: prefersReducedMotion ? 1 : 0.1,
      smoothWheel: !prefersReducedMotion,
      syncTouch: false,
    });
    const onScroll = () => ScrollTrigger.update();
    const onFrame = (time: number) => instance.raf(time * 1000);
    const progressTween = progressRef.current
      ? gsap.to(progressRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: document.documentElement, start: 0, end: "max", scrub: true },
        })
      : null;
    const refresh = () => ScrollTrigger.refresh();

    instance.on("scroll", onScroll);
    gsap.ticker.add(onFrame);
    gsap.ticker.lagSmoothing(0);
    window.addEventListener("load", refresh);
    lenisRef.current = instance;

    return () => {
      window.removeEventListener("load", refresh);
      instance.off("scroll", onScroll);
      gsap.ticker.remove(onFrame);
      progressTween?.scrollTrigger?.kill();
      progressTween?.kill();
      instance.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <SmoothScrollContext.Provider value={controller}>
      <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
      {children}
    </SmoothScrollContext.Provider>
  );
}
