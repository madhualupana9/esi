# ZENCODER AGENT PROMPT: Expert Air Systems — Premium Landing Page (Next.js)
 
## 0. ROLE & MISSION
 
You are a senior creative front-end engineer and motion designer. Build, **from scratch**, a premium, modern, high-performance single-page marketing website for **Expert Air Systems**, an AC and home appliance service company in Hyderabad. The design reference is the attached screenshot (a long-scroll landing page). Match its layout, content, hierarchy, colors and tone, and elevate it with cinematic scroll-driven motion, smooth scrolling and a real-time 3D hero.
 
Work autonomously, phase by phase. After each phase: run `npm run build` and `npm run lint`, fix all errors, and summarize what you did in 3-5 lines before moving on. Do not ask me questions unless truly blocked. Make sensible decisions and document them in `README.md`.
 
---
 
## 1. TECH STACK (mandatory)
 
| Concern | Technology |
|---|---|
| Framework | **Next.js (latest stable, App Router)** + **TypeScript (strict)** |
| Styling | **Tailwind CSS** (v4 if stable, else v3) + CSS variables for design tokens |
| Smooth scroll | **Lenis** (`lenis`), synced to GSAP's ticker |
| Scroll/timeline animation | **GSAP + ScrollTrigger** (`gsap`, `@gsap/react` `useGSAP`) |
| UI/component animation | **Motion** (formerly Framer Motion): `import { motion } from "motion/react"` |
| 3D | **Three.js + React Three Fiber (`@react-three/fiber`) + `@react-three/drei`** (+ `@react-three/postprocessing` only if the perf budget allows) |
| Icons | `lucide-react` |
| Fonts | `next/font` (see §3) |
| Forms | `react-hook-form` + `zod` |
| Package manager | npm (or pnpm if available) |
 
**Division of labor, so the libraries don't fight:**
- **Lenis** owns scrolling only.
- **GSAP/ScrollTrigger** owns anything scroll-scrubbed, pinned, parallaxed or sequenced across sections.
- **Motion** owns component-level animation: hover/tap, mount/unmount, `AnimatePresence`, layout animations, the reviews carousel, the mobile menu, and the booking modal.
- **R3F** owns the hero 3D scene and the subtle 3D accents. Never animate the same property with two libraries.
 
---
 
## 2. PROJECT SETUP
 
1. Scaffold: `npx create-next-app@latest expert-air-systems --ts --tailwind --eslint --app --src-dir --import-alias "@/*"`.
2. Install: `gsap @gsap/react lenis motion three @react-three/fiber @react-three/drei @types/three lucide-react react-hook-form zod @hookform/resolvers clsx tailwind-merge`.
3. Folder structure:
 
```
src/
  app/
    layout.tsx            // fonts, metadata, JSON-LD, <SmoothScrollProvider>
    page.tsx              // composes all sections
    globals.css           // tokens, base, utilities
    opengraph-image.tsx   // generated OG image
    sitemap.ts / robots.ts
  components/
    layout/   Header.tsx, MobileMenu.tsx, Footer.tsx, FloatingActions.tsx
    sections/ Hero.tsx, TrustStrip.tsx, Offers.tsx, Services.tsx,
              WhyMaintenance.tsx, HowItWorks.tsx, Reviews.tsx, FinalCTA.tsx
    three/    HeroScene.tsx, ACUnit.tsx, Airflow.tsx, SceneFallback.tsx
    ui/       Button.tsx, Badge.tsx, SectionLabel.tsx, PackageCard.tsx,
              ServiceCard.tsx, StarRating.tsx, MagneticButton.tsx,
              SplitText.tsx, Marquee.tsx, BookingModal.tsx
    providers/ SmoothScrollProvider.tsx
  lib/   gsap.ts (register plugins once), utils.ts, constants.ts, schema.ts
  data/  site.ts (all copy and content as typed objects)
  hooks/ useMediaQuery.ts, usePrefersReducedMotion.ts, useIsTouch.ts
public/ images/, models/ (if any), icons/
```
 
4. Put **all content in `src/data/site.ts`** (typed). Components never hardcode copy.
 
---
 
## 3. DESIGN SYSTEM (derive from the reference)
 
**Mood:** clean, airy, trustworthy, "cool air" — white and ice-blue canvas, deep navy anchors, red/orange for primary action, with a vivid red→purple gradient for hero emphasis. Premium, not template-y.
 
**Color tokens (CSS variables, tweak after sampling the screenshot):**
```
--navy-950: #0a1240;  --navy-900: #0f1b5c;  --navy-800: #1a2a8a;  (primary buttons, headings, dark banner)
--blue-500: #2f6bff;  --cyan-400: #38bdf8;  --ice-50: #f3f7ff;  --ice-100: #e8f0ff;
--ink-900: #0b1020;   --ink-600: #4a5272;   --line: #e3e8f5;
--red-500: #e11d2e;   --red-600: #c8101f;   (final CTA, "Your Doorstep" start)
--purple-600: #6a1fd1;                      (gradient end)
--gold-400: #f5b301;  (stars, "Most Booked" tag)
--whatsapp: #25d366;
--grad-accent: linear-gradient(90deg, var(--red-500), var(--purple-600));
--grad-hero-bg: radial-gradient(1200px 600px at 75% 10%, #dbe8ff 0%, #f3f7ff 45%, #ffffff 100%);
```
**Typography:** Display = a bold geometric/grotesque (e.g., `Plus Jakarta Sans` 700-800 or `Manrope`); body = `Inter`. Hero H1 `clamp(2.5rem, 6vw, 5rem)`, tight leading (~1.02), tracking -0.02em. Use fluid type scale.
**Shape & depth:** 20-28px radii on cards, pill buttons, soft layered shadows (`0 10px 30px -10px rgba(15,27,92,.25)`), glassmorphism on the trust strip and the "10+ Years" badge (backdrop-blur + 1px white/40 border), subtle noise overlay at 3-4% opacity.
**Layout:** max-width 1280px, 12-col grid, generous vertical rhythm (`py-24 lg:py-32`), mobile-first.
**Section labels:** small uppercase eyebrow with a short red line before it ("— CURRENT OFFERS").
 
---
 
## 4. PAGE CONTENT (replicate exactly; put it in `site.ts`)
 
**Brand:** Expert Air Systems (logo: "Expert" in navy script/bold + "Air Systems" in red italic with a swoosh; recreate as an SVG component `Logo.tsx`).
**Phone:** +91 9515014673 (`tel:+919515014673`). **WhatsApp:** `https://wa.me/919515014673?text=Hi%20Expert%20Air%20Systems%2C%20I%27d%20like%20to%20book%20a%20service`.
**Location served:** Himayatnagar, Hyderabad.
 
1. **Header (sticky):** Logo · nav (Home, Services ▾ [dropdown: AC, Refrigerator, Washing Machine, Geyser], Packages, Why Us, Reviews, FAQs, Contact) · navy pill phone button · green WhatsApp circle. Active-link pill highlight (shared `layoutId` animation with Motion). On scroll: shrink and gain a blurred glass background. Mobile: full-screen animated menu.
2. **Hero:** badge "Hyderabad's Trusted Home Appliance Service" (snowflake icon) · H1: "Expert Service for AC & Home Appliances at **Your Doorstep**" ("Your Doorstep" = red→purple gradient, italic) · subcopy: "Installation, repair, servicing and maintenance for ACs, refrigerators, washing machines and geysers in Hyderabad." · CTAs: **Book a Service →** (navy, primary), **Call Now** (outline, phone icon) · social proof: 4 avatar stack + "5,000+ Happy Customers" | star + "4.8/5 Customer Rating" · right side: 3D AC unit with blue airflow, plus a floating glass badge "10+ Years of Experience" with laurel icons.
3. **Trust strip (glass pill bar, 4 items with icons):** Same Day Service · 90-Day Service Warranty · Up to 20% Off on AMC Plans · Serving Himayatnagar, Hyderabad.
4. **Current Offers:** eyebrow "CURRENT OFFERS", H2 "Transparent Service Charges in Hyderabad", text "Professional service at fair and upfront pricing with no hidden costs.", outline button "View All Packages →". 4 package cards: **AC Service** (tag "Most Booked", "General service, cleaning & performance check", ₹499 Per AC) · **AC Installation** ("Professional & safe installation", ₹999 Starting from) · **AC Uninstall + Install** ("Remove, shift and reinstall your AC", ₹1,499 Per AC) · **AC Gas Filling** ("Refill refrigerant & leak check", ₹2,500 Up to 1.5 Ton). Each has a "Book Service →" button.
5. **Our Services:** eyebrow, H2 "Complete Home Appliance Care", text "Expert repair, servicing and installation for all your essential home appliances." 4 image cards with arrow buttons: AC Services, Refrigerator, Washing Machine, Geyser.
6. **Why Regular Maintenance Matters (dark navy rounded banner):** eyebrow, H2 "Keep Your AC Efficient, Longer & Trouble-Free", text "Regular servicing improves cooling, saves electricity and extends the life of your AC." Center: a glowing AC cutaway or 3D accent. Right checklist with icons: Better Cooling · Lower Power Bills · Longer AC Life · Fewer Breakdowns.
7. **How It Works:** eyebrow, H2 "Book an AC Technician in 5 Simple Steps". Five circular-icon steps on a dotted connector line: 1 Book Appointment (Call or book online) · 2 Technician Visit (On-time at your location) · 3 Inspection (Check & diagnose the issue) · 4 Service / Repair (Professional service with genuine parts) · 5 Testing (Ensure proper working and cooling).
8. **Customer Reviews:** eyebrow, H2 "What Our Customers Say". Carousel with prev/next arrows and dots. Three seeded reviews (5 stars): **Rakesh Kumar** "Excellent AC service! The technician was on time and fixed the issue quickly. Highly recommended." · **Sravani Reddy** "Very good service for my washing machine. Affordable and hassle-free experience." · **Manoj Varma** "Booked AC installation and they did a neat job with proper core cutting. Great service!" Add 2-3 more plausible placeholder reviews so the carousel scrolls.
9. **Final CTA band:** a Charminar-silhouette illustration at left (SVG, original, simplified), H2 "Need AC or Appliance Service in Hyderabad?", text "Get fast, reliable and affordable service at your doorstep.", red **Book a Service →** pill, round phone button, round WhatsApp button.
10. **Footer:** logo, short blurb, quick links, services, contact (phone, area), © line. Add a small FAQ accordion section before the footer (4-6 Qs on pricing, warranty, timing, areas, brands, payments) because "FAQs" is in the nav.
11. **Floating actions:** persistent bottom-right WhatsApp + call buttons on mobile; a sticky "Book a Service" bar on mobile after the hero.
 
**Booking modal** (opens from every "Book a Service" button): fields Name, Phone (10-digit Indian validation), Service (select), Preferred date/time, Address/Locality, optional Notes. On submit, validate with zod, then POST to `/api/book` (route handler that logs and returns success; leave a clearly marked TODO to wire email/Google Sheets/WhatsApp API). Show an animated success state.
 
---
 
## 5. MOTION & EFFECTS SPEC (the "premium" layer)
 
### 5.1 Lenis + GSAP wiring (`SmoothScrollProvider.tsx`)
- Client component. Create one Lenis instance (`lerp: 0.1`, `smoothWheel: true`, `syncTouch: false`).
- Sync correctly:
  ```ts
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  ```
- Register `ScrollTrigger` once in `lib/gsap.ts`. Clean up on unmount (`lenis.destroy()`, `gsap.ticker.remove`).
- Expose Lenis through context, with `scrollTo` used by anchor links (offset for the sticky header). Provide a scroll-progress bar at the top (GSAP-scrubbed scaleX).
- Respect `prefers-reduced-motion`: disable Lenis smoothing and all scrubbed/parallax animation, keeping simple fades.
 
### 5.2 Hero
- **Page-load intro timeline (GSAP):** header slides down; badge fades in; H1 reveals line by line (mask/clip-path with `SplitText`-style custom splitter; do not rely on the paid plugin, write a small word/line splitter); "Your Doorstep" gradient sweeps in; subcopy and CTAs stagger up; stats count up (5,000+, 4.8) with `gsap` number tweens; glass badge pops in with a spring.
- **3D scene (R3F, see §6)** fades/scales in as the intro finishes.
- **Scroll-out:** on scroll, the hero text drifts up with a slight parallax while the AC unit moves, tilts and the airflow intensifies (scrubbed via ScrollTrigger, driving a shared `progress` ref consumed in `useFrame`).
- **Pointer parallax:** subtle mouse-follow rotation of the 3D unit (damped), disabled on touch.
- Magnetic effect on primary CTAs (`MagneticButton`, Motion springs).
 
### 5.3 Trust strip
Glass bar rises and overlaps the hero bottom; items stagger in with icon "draw" micro-animations.
 
### 5.4 Offers / Packages
- Cards stagger-reveal (y + opacity + slight rotateX) on enter.
- Hover: lift, soft glow, tilt-toward-cursor (3D tilt via Motion `useMotionValue`/`useTransform`), price number does a rolling-digit flourish, button arrow slides.
- "Most Booked" tag has a gentle shimmer loop.
 
### 5.5 Services
- Image cards with a clip-path reveal on enter; on hover the image scales, the arrow button fills navy and rotates 45°. Consider a horizontal marquee of appliance names between sections (optional, subtle).
 
### 5.6 Why Maintenance (hero-grade moment)
- **Pinned scroll section** (ScrollTrigger `pin`, `scrub`) on desktop: the dark banner pins while the AC cutaway/airflow animates (fan spins faster, filter "cleans", air color shifts from warm/dusty to cool blue) and the four benefit items light up one by one as progress advances. On mobile, replace the pin with a simple reveal.
- Background has an animated particle/gradient glow.
 
### 5.7 How It Works
- The dotted connector line draws itself (SVG `stroke-dashoffset` scrubbed to scroll); each step's icon circle activates (scale + glow + fill) as the line reaches it; text fades up per step.
 
### 5.8 Reviews
- Motion-driven carousel: drag/swipe with spring snap, arrows and dots, `AnimatePresence` for transitions, star icons fill in sequence on view, auto-advance every ~6s, pausing on hover and focus.
 
### 5.9 Final CTA
Charminar skyline parallaxes at a slower speed than the text; red CTA pulses softly (ring ripple); the WhatsApp and phone buttons bounce in.
 
### 5.10 Global polish
- Section headings: line-mask reveals, with eyebrow lines scaling in from the left.
- Custom cursor (desktop only): a small dot + ring that grows over interactive elements, with `mix-blend-mode`. Must not break accessibility, and hide it on touch devices.
- Image reveal and subtle scroll parallax on decorative images (plants, sofa in the hero).
- Page transitions are not needed (single page), but add smooth anchor scrolling.
- Optional preloader (≤1.2s, brand mark + progress) that never blocks LCP unnecessarily; skip it if it hurts Lighthouse.
 
---
 
## 6. THREE.JS / R3F SPEC
 
**`HeroScene.tsx`** (dynamic import with `ssr: false`, `next/dynamic`, a skeleton/poster fallback while loading):
- `<Canvas dpr={[1, 1.75]} camera={{ fov: 35, position: [0, 0, 6] }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>` with a transparent background so the page gradient shows through.
- **ACUnit:** build a stylized split-AC **procedurally** (rounded box body via `RoundedBox` from drei, a slim louver slit with a slightly open flap, a subtle LED indicator, "Expert Air Systems" text via a canvas texture or `Text` from drei). White glossy material (`MeshPhysicalMaterial`, clearcoat), soft shadows (`ContactShadows`), and a studio `Environment` preset (use `preset="city"` or `"studio"`; if remote HDRI fetching is a risk, use `Lightformer`s inside `Environment` instead).
  - If a GLB asset is later provided, support swapping via `useGLTF`, but the procedural version must work with zero external assets.
- **Airflow:** a GPU-friendly particle/ribbon system (instanced points or a custom `shaderMaterial` with noise-displaced flowing lines) streaming from the louver downward in cyan→blue gradient, additive blending, with a gentle curl-noise motion. Intensity is driven by scroll `progress`.
- **Idle motion:** float (`Float` from drei, small amplitude), plus a damped pointer rotation.
- **Performance rules:** keep draw calls low, instanced geometry, no heavy post-processing by default (optionally a very light Bloom on the airflow, gated by a device-tier check), `frameloop="demand"` when the hero is off-screen (use IntersectionObserver to pause), cap DPR, dispose resources on unmount.
- **Fallbacks:** if WebGL is unavailable, the user prefers reduced motion, or a low-power/mobile tier is detected, render a static high-quality hero image (`SceneFallback.tsx`) with a CSS-animated airflow gradient instead. Never let a 3D failure break the page (wrap it in an error boundary).
- **Secondary 3D accent** (optional if budget allows): a small R3F canvas inside the "Why Maintenance" banner showing a cutaway of the AC with a spinning fan.
 
---
 
## 7. IMAGES & ASSETS
- No external stock-photo dependencies that may 404. Create **original** assets: inline SVG logo, SVG icons via lucide, a Charminar silhouette SVG, appliance illustrations (clean vector or CSS/SVG renditions for AC, fridge, washing machine, geyser, gas gauges), avatar placeholders (initial-based gradient circles, or `public/images/avatars/*` placeholders).
- Use `next/image` with explicit sizes, `priority` only for the LCP element, and modern formats.
- Do **not** reproduce any third-party brand logos.
 
---
 
## 8. RESPONSIVE BEHAVIOR
Breakpoints: 360, 390, 768, 1024, 1280, 1536.
- Offers: 4-col → 2-col → horizontal snap-scroll carousel on mobile.
- Services: 4-col → 2×2.
- How It Works: horizontal 5-step → vertical timeline on mobile (the line draws top-to-bottom).
- Pinning and heavy scrubbing are desktop-only (`gsap.matchMedia()`); keep mobile light, with smooth reveal animations only.
- Touch targets ≥ 44px. No horizontal overflow at any width.
 
---
 
## 9. PERFORMANCE, A11Y, SEO (non-negotiable)
 
- **Targets:** Lighthouse mobile ≥ 90 Performance, ≥ 95 Accessibility/Best Practices/SEO; LCP < 2.5s, CLS < 0.05, INP < 200ms. Lazy-load below-the-fold sections' heavy code, and dynamically import R3F.
- Use `will-change` sparingly, animate only `transform`/`opacity`, avoid layout thrash, and use `gsap.context()` / `useGSAP` for cleanup, `ScrollTrigger.refresh()` after fonts and images load.
- **A11y:** semantic landmarks, one H1, skip-to-content link, visible focus rings, keyboard-operable carousel/menu/modal (focus trap, Esc to close), ARIA labels on icon buttons, sufficient color contrast (check the white-on-navy and white-on-red text), `prefers-reduced-motion` honored everywhere, 3D canvas marked `aria-hidden` with equivalent content in the DOM.
- **SEO:** metadata via the Metadata API (title "AC Service & Repair in Hyderabad | Expert Air Systems", description, canonical, OG/Twitter), `LocalBusiness` + `Service` + `FAQPage` + `AggregateRating` JSON-LD, sitemap, robots, geo-relevant copy (Himayatnagar, Hyderabad), and `lang="en-IN"`.
- Analytics-ready: a single `lib/analytics.ts` stub with event helpers (`trackBookClick`, `trackCall`, `trackWhatsApp`), and no vendor lock-in.
 
---
 
## 10. CODE QUALITY RULES
- TypeScript strict, no `any`. ESLint clean. Prettier-formatted.
- Server Components by default; add `"use client"` only where hooks/animation are needed. Keep client boundaries small.
- Reusable, typed, composable components; no copy-pasted blocks; tokens over magic numbers.
- Every animation hook cleans up after itself (no leaked ScrollTriggers, tickers or RAFs). Verify there are no duplicate Lenis instances under React Strict Mode.
- Comment non-obvious animation math and the Lenis/GSAP sync only. No dead code.
- Env/config in `lib/constants.ts` (phone, WhatsApp, address).
 
---
 
## 11. EXECUTION PLAN (follow in order; verify at each step)
 
**Phase 1 — Foundation:** scaffold, install deps, tokens, fonts, Tailwind theme, `site.ts` content, `SmoothScrollProvider` (Lenis↔GSAP sync), utility hooks, base layout, Button/Badge/SectionLabel primitives.
**Phase 2 — Static build:** build every section pixel-faithful to the reference, fully responsive, with no animation yet. Compare to the screenshot and fix the spacing/typography/color deltas.
**Phase 3 — 3D hero:** `HeroScene` with the procedural AC, airflow shader, lighting, pointer parallax, fallbacks, and error boundary. Hit the perf budget.
**Phase 4 — Motion layer:** hero intro timeline, scroll reveals, pinned Why-Maintenance sequence, How-It-Works line draw, package-card tilt, reviews carousel, magnetic buttons, custom cursor, scroll progress.
**Phase 5 — Functionality:** header/mobile menu/dropdown, booking modal + API route + validation, FAQ accordion, floating actions, anchor scrolling.
**Phase 6 — Hardening:** reduced-motion pass, a11y audit, SEO/JSON-LD, Lighthouse run and fixes, cross-browser sanity (Chrome, Safari, Firefox, mobile Safari/Chrome), Strict Mode and memory-leak check, final cleanup.
**Phase 7 — Docs:** `README.md` with setup, scripts, project structure, how to edit content in `site.ts`, how to swap in a GLB model, how to hook up the booking endpoint, and a list of the animation systems.
 
---
 
## 12. ACCEPTANCE CHECKLIST (all must pass before you finish)
- [ ] `npm run build` and `npm run lint` pass with zero errors/warnings.
- [ ] Layout and content match the reference at 1440px and look excellent at 390px.
- [ ] The 3D hero renders, responds to the pointer and scroll, and degrades gracefully when WebGL/low-power/reduced-motion applies.
- [ ] Lenis scrolling is smooth, ScrollTrigger positions are accurate (no drift after resize/font load), and there are no jank spikes at 60fps on a mid-range laptop.
- [ ] Every "Book a Service" CTA opens the modal; call and WhatsApp links work.
- [ ] Reduced-motion mode shows a calm, fully usable page.
- [ ] Lighthouse mobile targets in §9 are met (report the real numbers).
- [ ] No console errors or hydration warnings; no leaked listeners/triggers.
 
When finished, print a concise summary: what was built, key decisions, Lighthouse scores, and any follow-ups (e.g., real photography, a real GLB model, the real booking backend).
 
---
 
## 13. GUARDRAILS
- Do not add features, pages, or dependencies beyond this spec without noting why.
- Do not use copyrighted images or third-party brand assets.
- Don't sacrifice usability, performance, or accessibility for a flashy effect. If an effect fails the perf budget, simplify it and note it in the README.
- If a library version has breaking API changes (Next.js, Tailwind v4, Motion, R3F), consult the current official docs and adapt, rather than forcing outdated patterns.
 