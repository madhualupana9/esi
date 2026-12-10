"use client";

import { useRef, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { heroScrollProgress, maintenanceScrollProgress } from "@/lib/motion-state";
import { useLenis } from "@/components/providers/SmoothScrollProvider";

export function LandingEffects({ scope }: { scope: RefObject<HTMLElement | null> }) {
  const { reducedMotion } = useLenis();
  const gsapContext = useRef<gsap.MatchMedia | null>(null);

  useGSAP(() => {
    const root = scope.current ?? document.querySelector<HTMLElement>("main");
    if (!root) return;

    const matchMedia = gsap.matchMedia(root);
    const revealTargets = gsap.utils.toArray<HTMLElement>(".section-label, .section-intro h2, .section-intro > p, .section-head > .button", root);
    let refresh: (() => void) | undefined;
    let sceneObserver: MutationObserver | undefined;
    let lateSceneTween: gsap.core.Tween | undefined;

    const context = gsap.context(() => {
      gsapContext.current = matchMedia;

      if (reducedMotion) {
        revealTargets.forEach((element) => gsap.from(element, {
          autoAlpha: 0,
          y: 8,
          duration: 0.35,
          ease: "power1.out",
          scrollTrigger: { trigger: element, start: "top 90%", once: true },
        }));
      } else {
        const header = document.querySelector<HTMLElement>(".site-header");
        const heroScene = root.querySelector<HTMLElement>(".hero-scene");
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        if (header) intro.from(header, { y: -18, autoAlpha: 0, duration: 0.38 });
        intro
          .from(".hero-badge", { autoAlpha: 0, y: 18, duration: 0.35 }, header ? "-=0.12" : 0)
          .from(".hero h1", { autoAlpha: 0, y: 30, duration: 0.55 }, "-=0.12")
          .from(".hero h1 em", { clipPath: "inset(0 100% 0 0)", duration: 0.48, ease: "power2.out" }, "-=0.34")
          .from(".hero-description", { autoAlpha: 0, y: 18, duration: 0.4 }, "-=0.24")
          .from(".hero-actions .button", { autoAlpha: 0, y: 16, stagger: 0.1, duration: 0.35 }, "-=0.18")
          .from(".hero-proof", { autoAlpha: 0, y: 12, duration: 0.35 }, "-=0.16")
          .from(".experience-badge", { autoAlpha: 0, scale: 0.72, rotation: -10, duration: 0.55, ease: "back.out(1.7)" }, "-=0.28");
        if (heroScene) {
          intro.from(heroScene, { autoAlpha: 0, scale: 0.94, duration: 0.65 }, "-=0.5");
        } else {
          sceneObserver = new MutationObserver(() => {
            const loadedScene = root.querySelector<HTMLElement>(".hero-scene");
            if (!loadedScene) return;
            sceneObserver?.disconnect();
            lateSceneTween = gsap.from(loadedScene, { autoAlpha: 0, scale: 0.94, duration: 0.65, ease: "power3.out" });
          });
          sceneObserver.observe(root, { childList: true, subtree: true });
        }

        root.querySelectorAll<HTMLElement>("[data-count]").forEach((counter) => {
          const value = Number(counter.dataset.count);
          const decimals = Number(counter.dataset.decimals ?? 0);
          const count = { value: 0 };
          gsap.to(count, {
            value,
            duration: 1.1,
            delay: 0.45,
            ease: "power2.out",
            onUpdate: () => { counter.textContent = `${decimals ? count.value.toFixed(decimals) : Math.round(count.value).toLocaleString()}${counter.dataset.suffix ?? ""}`; },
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
          gsap.to(".hero-copy", { y: -54, autoAlpha: 0.45, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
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
            scrollTrigger: { trigger: maintenance, start: "top top+=68", end: "+=1400", pin: true, scrub: 1, anticipatePin: 1 },
          });
          timeline.to(sequence, { progress: 1, duration: 1, ease: "none", onUpdate: () => { maintenanceScrollProgress.current = sequence.progress; } }, 0);
          timeline.fromTo(".maintenance-art", { rotation: -4, scale: 0.92 }, { rotation: 2, scale: 1.03, ease: "none" }, 0);
          timeline.fromTo(".maintenance-benefits li", { autoAlpha: 0.35, x: 20 }, { autoAlpha: 1, x: 0, stagger: 0.16, ease: "none" }, 0.15);
          const services = root.querySelector<HTMLElement>(".services-section");
          const orb = root.querySelector<HTMLElement>(".hero-backdrop span:nth-child(2)");
          if (services && orb) gsap.to(orb, { yPercent: 20, ease: "none", scrollTrigger: { trigger: services, start: "top bottom", end: "bottom top", scrub: 1 } });
          return () => { maintenanceScrollProgress.current = 0; };
        });
      }

      revealTargets.forEach((element) => gsap.from(element, {
        autoAlpha: 0,
        y: reducedMotion ? 0 : 22,
        duration: reducedMotion ? 0.35 : 0.65,
        ease: "power2.out",
        scrollTrigger: { trigger: element, start: "top 90%", once: true },
      }));

      [".offer-card", ".service-card", ".process-steps li", ".review-card"].forEach((selector) => {
        const cards = gsap.utils.toArray<HTMLElement>(selector, root);
        ScrollTrigger.batch(cards, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => gsap.fromTo(batch, {
            autoAlpha: 0,
            y: reducedMotion ? 8 : 40,
            scale: reducedMotion ? 1 : 0.97,
            rotateX: reducedMotion ? 0 : 2,
            transformPerspective: 900,
          }, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            rotateX: 0,
            duration: reducedMotion ? 0.35 : 0.7,
            stagger: reducedMotion ? 0 : 0.1,
            ease: "power3.out",
            overwrite: true,
          }),
        });
      });

      const connector = root.querySelector<SVGPathElement>(".process-connector path");
      const processSteps = root.querySelector<HTMLElement>(".process-steps");
      if (connector && processSteps) {
        const length = connector.getTotalLength();
        gsap.set(connector, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(connector, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: processSteps, start: "top 75%", end: "bottom 60%", scrub: 0.7 } });
      }

      const marqueeTrack = root.querySelector<HTMLElement>(".marquee-track");
      const marqueeSection = root.querySelector<HTMLElement>(".service-marquee");
      if (marqueeTrack && marqueeSection && !reducedMotion) {
        const marquee = gsap.to(marqueeTrack, { xPercent: -50, duration: 22, repeat: -1, ease: "none" });
        ScrollTrigger.create({ trigger: marqueeSection, start: "top bottom", end: "bottom top", onUpdate: (self) => {
          const velocity = Math.min(2.2, Math.abs(self.getVelocity()) / 1400);
          gsap.to(marquee, { timeScale: 1 + velocity, duration: 0.25, overwrite: true });
          gsap.to(marqueeTrack, { skewX: Math.sign(self.getVelocity()) * Math.min(4, velocity * 2), duration: 0.25, overwrite: true });
        } });
      }

      refresh = () => ScrollTrigger.refresh();
      void document.fonts.ready.then(() => refresh?.());
      window.addEventListener("load", refresh, { once: true });
    }, root);

    return () => {
      if (refresh) window.removeEventListener("load", refresh);
      sceneObserver?.disconnect();
      lateSceneTween?.kill();
      matchMedia.revert();
      context.revert();
      gsapContext.current = null;
      heroScrollProgress.current = 0;
      maintenanceScrollProgress.current = 0;
    };
  }, { dependencies: [reducedMotion], revertOnUpdate: true });

  return null;
}
