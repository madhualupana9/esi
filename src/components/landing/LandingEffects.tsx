"use client";

import { useRef, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { heroScrollProgress, maintenanceScrollProgress } from "@/lib/motion-state";
import { useLenis } from "@/components/providers/SmoothScrollProvider";

export function LandingEffects({ scope }: { scope: RefObject<HTMLElement | null> }) {
  const { motionTier, setAnimationFailed } = useLenis();
  const gsapContext = useRef<gsap.MatchMedia | null>(null);

  useGSAP(() => {
    const root = scope.current ?? document.querySelector<HTMLElement>("main");
    if (!root) return;

    const revealTargets = gsap.utils.toArray<HTMLElement>(".section-label, .section-intro h2, .section-intro > p, .section-head > .button", root);
    revealTargets.forEach((element) => element.setAttribute("data-reveal", ""));
    const counters = gsap.utils.toArray<HTMLElement>("[data-count]", root);
    const setFinalCounters = () => counters.forEach((counter) => {
      const value = Number(counter.dataset.count);
      const decimals = Number(counter.dataset.decimals ?? 0);
      counter.textContent = `${decimals ? value.toFixed(decimals) : value.toLocaleString()}${counter.dataset.suffix ?? ""}`;
    });
    const revealFailsafe = () => {
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
        const style = window.getComputedStyle(element);
        if (style.visibility === "hidden" || Number(style.opacity) < 1) {
          element.style.visibility = "visible";
          element.style.opacity = "1";
          element.style.transform = "none";
        }
      });
      setFinalCounters();
    };

    let failsafeTimer = 0;
    const armFailsafe = () => {
      window.clearTimeout(failsafeTimer);
      failsafeTimer = window.setTimeout(revealFailsafe, 2500);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") revealFailsafe();
    };
    const onRuntimeError = (event: ErrorEvent | PromiseRejectionEvent) => {
      const message = "message" in event ? event.message : String(event.reason ?? "");
      if (/gsap|scrolltrigger|animation/i.test(message)) {
        revealFailsafe();
        setAnimationFailed();
      }
    };
    if (document.readyState === "complete") armFailsafe();
    else window.addEventListener("load", armFailsafe, { once: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("error", onRuntimeError);
    window.addEventListener("unhandledrejection", onRuntimeError);

    if (motionTier === "none") {
      revealFailsafe();
      return () => {
        window.clearTimeout(failsafeTimer);
        window.removeEventListener("load", armFailsafe);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        window.removeEventListener("error", onRuntimeError);
        window.removeEventListener("unhandledrejection", onRuntimeError);
      };
    }

    const matchMedia = gsap.matchMedia(root);
    let sceneObserver: MutationObserver | undefined;
    let lateSceneTween: gsap.core.Tween | undefined;
    let mutationObserver: MutationObserver | undefined;
    let context: gsap.Context | undefined;
    let refreshTimer = 0;

    try {
      context = gsap.context(() => {
        gsapContext.current = matchMedia;
        const isFull = motionTier === "full";
        const header = document.querySelector<HTMLElement>(".site-header");
        const heroScene = root.querySelector<HTMLElement>(".hero-scene");

        if (isFull) {
          const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
          if (header) intro.fromTo(header, { y: -18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.38 });
          intro
            .fromTo(".hero-badge", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.35 }, header ? "-=0.12" : 0)
            .fromTo(".hero h1", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.55 }, "-=0.12")
            .fromTo(".hero h1 em", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.48, ease: "power2.out" }, "-=0.34")
            .fromTo(".hero-description", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.4 }, "-=0.24")
            .fromTo(".hero-actions .button", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.35 }, "-=0.18")
            .fromTo(".hero-proof", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35 }, "-=0.16")
            .fromTo(".experience-badge", { autoAlpha: 0, scale: 0.72, rotation: -10 }, { autoAlpha: 1, scale: 1, rotation: -4, duration: 0.55, ease: "back.out(1.7)" }, "-=0.28");
          if (heroScene) intro.fromTo(heroScene, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.65 }, "-=0.5");
          else {
            sceneObserver = new MutationObserver(() => {
              const loadedScene = root.querySelector<HTMLElement>(".hero-scene");
              if (!loadedScene) return;
              sceneObserver?.disconnect();
              lateSceneTween = gsap.fromTo(loadedScene, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.65, ease: "power3.out" });
            });
            sceneObserver.observe(root, { childList: true, subtree: true });
          }

          const coverage = root.querySelector<HTMLElement>(".service-coverage");
          const coverageTitle = coverage?.querySelector<HTMLElement>(".coverage-heading-title");
          const coverageIntro = coverage?.querySelector<HTMLElement>(".coverage-intro");
          const coverageCards = gsap.utils.toArray<HTMLElement>(".coverage-item", root);
          const coverageWhatsApp = coverage?.querySelector<HTMLElement>(".coverage-whatsapp-card");
          const coverageMap = coverage?.querySelector<HTMLElement>(".coverage-map-card");
          const coverageBlobs = coverage?.querySelectorAll<HTMLElement>(".coverage-aurora");
          [coverageTitle, coverageIntro, ...coverageCards, coverageWhatsApp, coverageMap]
            .filter((element): element is HTMLElement => Boolean(element))
            .forEach((element) => element.setAttribute("data-reveal", ""));

          if (coverage && coverageTitle && coverageIntro) {
            gsap.fromTo(coverageTitle, { autoAlpha: 0, y: 18 }, {
              autoAlpha: 1,
              y: 0,
              duration: 0.65,
              ease: "power3.out",
              scrollTrigger: { trigger: coverage, start: "top 82%", once: true },
            });
            gsap.fromTo(coverageIntro, { autoAlpha: 0, y: 16 }, {
              autoAlpha: 1,
              y: 0,
              duration: 0.55,
              delay: 0.15,
              ease: "power3.out",
              scrollTrigger: { trigger: coverage, start: "top 82%", once: true },
            });
            coverageCards.forEach((card, index) => gsap.fromTo(card, { autoAlpha: 0, y: 28 }, {
              autoAlpha: 1,
              y: 0,
              duration: 0.62,
              delay: index * 0.08,
              ease: "power3.out",
              scrollTrigger: { trigger: card, start: "top 91%", once: true },
            }));
            if (coverageWhatsApp) gsap.fromTo(coverageWhatsApp, { autoAlpha: 0, y: 24 }, {
              autoAlpha: 1,
              y: 0,
              duration: 0.62,
              ease: "power3.out",
              scrollTrigger: { trigger: coverageWhatsApp, start: "top 91%", once: true },
            });
            if (coverageMap) gsap.fromTo(coverageMap, { autoAlpha: 0, scale: 0.97, clipPath: "inset(8% 8% 8% 8% round 28px)" }, {
              autoAlpha: 1,
              scale: 1,
              clipPath: "inset(0% 0% 0% 0% round 28px)",
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: { trigger: coverageMap, start: "top 88%", once: true },
            });
            if (coverageBlobs?.length) matchMedia.add("(min-width: 1024px)", () => {
              gsap.to(coverageBlobs, { yPercent: -10, ease: "none", stagger: 0.08, scrollTrigger: { trigger: coverage, start: "top bottom", end: "bottom top", scrub: 1 } });
            });
          }

          counters.forEach((counter) => {
            const value = Number(counter.dataset.count);
            const decimals = Number(counter.dataset.decimals ?? 0);
            const finalText = counter.textContent ?? "";
            const count = { value: 0 };
            ScrollTrigger.create({
              trigger: counter,
              start: "top 92%",
              once: true,
              onEnter: () => {
                counter.textContent = "0";
                gsap.to(count, {
                  value,
                  duration: 1.1,
                  delay: 0.2,
                  ease: "power2.out",
                  onUpdate: () => { counter.textContent = `${decimals ? count.value.toFixed(decimals) : Math.round(count.value).toLocaleString()}${counter.dataset.suffix ?? ""}`; },
                  onComplete: () => { counter.textContent = finalText; },
                });
              },
            });
          });

          const hero = root.querySelector<HTMLElement>(".hero");
          const heroScrub = { progress: 0 };
          if (hero) {
            gsap.to(heroScrub, {
              progress: 1,
              ease: "none",
              onUpdate: () => { heroScrollProgress.current = heroScrub.progress; },
              scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 },
            });
            gsap.fromTo(".hero-copy", { y: 0, autoAlpha: 1 }, { y: -54, autoAlpha: 0.45, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
            gsap.to(".hero-backdrop span", { yPercent: -18, stagger: 0.08, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1 } });
          }

          const skyline = root.querySelector<HTMLElement>(".cta-skyline");
          const finalCta = root.querySelector<HTMLElement>(".final-cta");
          if (skyline && finalCta) gsap.to(skyline, { yPercent: -12, ease: "none", scrollTrigger: { trigger: finalCta, start: "top bottom", end: "bottom top", scrub: 1 } });

          matchMedia.add("(min-width: 1024px)", () => {
            const maintenance = root.querySelector<HTMLElement>(".maintenance-section");
            if (!maintenance) return;
            const sequence = { progress: 0 };
            const timeline = gsap.timeline({
              scrollTrigger: { trigger: maintenance, start: "top top+=68", end: "+=900", pin: true, scrub: 1, anticipatePin: 1 },
            });
            timeline.to(sequence, { progress: 1, duration: 1, ease: "none", onUpdate: () => { maintenanceScrollProgress.current = sequence.progress; } }, 0);
            timeline.fromTo(".maintenance-art", { rotation: -4, scale: 0.96 }, { rotation: 2, scale: 1.02, ease: "none" }, 0);
            timeline.fromTo(".maintenance-benefits li", { autoAlpha: 0.45, x: 12 }, { autoAlpha: 1, x: 0, stagger: 0.16, ease: "none" }, 0.15);
            return () => { maintenanceScrollProgress.current = 0; };
          });
        }

        revealTargets.filter((element) => !element.closest(".hero")).forEach((element) => {
          ScrollTrigger.create({
            trigger: element,
            start: "top 90%",
            once: true,
            onEnter: () => gsap.fromTo(element,
              { autoAlpha: 0, y: isFull ? 28 : 8 },
              { autoAlpha: 1, y: 0, duration: isFull ? 0.65 : 0.28, ease: isFull ? "power3.out" : "power1.out", overwrite: true },
            ),
          });
        });

        [".offer-card", ".service-card", ".process-steps li", ".review-card", ".faq-item"].forEach((selector) => {
          const cards = gsap.utils.toArray<HTMLElement>(selector, root).filter((element) => !element.closest(".hero"));
          cards.forEach((element) => element.setAttribute("data-reveal", ""));
          ScrollTrigger.batch(cards, {
            start: "top 90%",
            once: true,
            onEnter: (batch) => gsap.fromTo(batch, {
              autoAlpha: 0,
              y: isFull ? 32 : 8,
              scale: isFull ? 0.98 : 1,
            }, {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: isFull ? 0.65 : 0.28,
              stagger: isFull ? 0.08 : 0,
              ease: isFull ? "power3.out" : "power1.out",
              overwrite: true,
            }),
          });
        });

        const connector = root.querySelector<SVGPathElement>(".process-connector path");
        const processSteps = root.querySelector<HTMLElement>(".process-steps");
        if (connector && processSteps && isFull) {
          const length = connector.getTotalLength();
          gsap.set(connector, { strokeDasharray: length, strokeDashoffset: length });
          gsap.to(connector, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: processSteps, start: "top 75%", end: "bottom 60%", scrub: 0.7 } });
        }

        const marqueeTrack = root.querySelector<HTMLElement>(".marquee-track");
        const marqueeSection = root.querySelector<HTMLElement>(".service-marquee");
        if (marqueeTrack && marqueeSection && isFull) {
          const marquee = gsap.to(marqueeTrack, { xPercent: -50, duration: 24, repeat: -1, ease: "none" });
          ScrollTrigger.create({ trigger: marqueeSection, start: "top bottom", end: "bottom top", onUpdate: (self) => {
            const velocity = Math.min(1.8, Math.abs(self.getVelocity()) / 1600);
            gsap.to(marquee, { timeScale: 1 + velocity, duration: 0.25, overwrite: true });
            gsap.to(marqueeTrack, { skewX: Math.sign(self.getVelocity()) * Math.min(3, velocity * 1.5), duration: 0.25, overwrite: true });
          } });
        }
      }, root);

      refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 60);
      void document.fonts.ready.then(() => ScrollTrigger.refresh());
      mutationObserver = new MutationObserver((records) => {
        if (records.some((record) => [...record.addedNodes].some((node) => node instanceof HTMLCanvasElement || node instanceof HTMLImageElement))) {
          window.clearTimeout(refreshTimer);
          refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 100);
        }
      });
      mutationObserver.observe(root, { childList: true, subtree: true });
    } catch {
      revealFailsafe();
      setAnimationFailed();
    }

    return () => {
      window.clearTimeout(failsafeTimer);
      window.clearTimeout(refreshTimer);
      window.removeEventListener("load", armFailsafe);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("error", onRuntimeError);
      window.removeEventListener("unhandledrejection", onRuntimeError);
      sceneObserver?.disconnect();
      mutationObserver?.disconnect();
      lateSceneTween?.kill();
      context?.revert();
      matchMedia.revert();
      gsapContext.current = null;
      heroScrollProgress.current = 0;
      maintenanceScrollProgress.current = 0;
    };
  }, { dependencies: [motionTier], revertOnUpdate: true });

  return null;
}
