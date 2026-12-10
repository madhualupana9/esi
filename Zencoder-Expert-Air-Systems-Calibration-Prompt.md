ZENCODER AGENT PROMPT (v3): Calibrate Sizes, Add Glassmorphism, and Make the Animation Stack Actually Run
0. WHAT WENT WRONG (read carefully)

You are editing an existing Next.js project (App Router, TypeScript, Tailwind) for Expert Air Systems. The last revision made things worse:

Everything is oversized. Headings, section padding, cards and gaps were scaled up too far. The page is now extremely long and sparse, with huge H1/H2s that wrap onto 4-5 lines. It must look like a refined, compact premium site (think Linear, Stripe, Vercel, Apple product pages), not a poster.
Glassmorphism is missing. Cards and surfaces look flat and white. There is no frosted glass, no layered depth, and no luminous borders.
Animations and 3D are not visible. The hero shows a flat AC with a few static arcs, which looks like the fallback, not a live React Three Fiber scene. Nothing noticeable happens on scroll. GSAP, ScrollTrigger, Motion, Lenis and R3F are installed but are not producing visible results.

Your job: (A) diagnose why the effects aren't running and fix the root causes, (B) recalibrate all sizes and spacing to the exact values below, (C) add a real glassmorphism system, (D) implement a defined set of unmistakable effects, and (E) prove it with automated checks. Do not rewrite from scratch. Keep content (src/data/site.ts), routes and structure. Rewrite whatever is wrong.

Work in the phases in §10. After each phase run npm run build && npm run lint, then print a 3-line summary. Do not say "done" until the gate in §9 passes with evidence.

1. PHASE 0: DIAGNOSE WHY NOTHING ANIMATES (do this first, before any styling)

Create DIAGNOSIS.md and, for each item, record evidence (file + line + observed behavior in the browser via Playwright), then fix it.

Is the hero 3D a fallback? Find the logic deciding between HeroScene and SceneFallback. Common culprits: a low-power/mobile/navigator.hardwareConcurrency heuristic that is too aggressive, prefers-reduced-motion being true in the headless/dev browser, a WebGL check failing, an error boundary silently catching an exception, or dynamic(..., { ssr:false }) never resolving. Add a dev-only console log stating exactly why the fallback was chosen. Then make the 3D scene render by default on any device with WebGL (only fall back on true failure or reduce motion). Fix any thrown error. Check that the canvas container has an explicit pixel height.
Is Lenis running? Confirm the provider is mounted in layout.tsx, a single instance exists (Strict Mode safe), html.lenis class is present on <html> at runtime, and scroll-behavior: smooth is NOT set anywhere in CSS. Confirm lenis.on('scroll', ScrollTrigger.update) + gsap.ticker.add sync exists.
Are GSAP effects attached? Count ScrollTrigger.getAll().length at runtime. If it is under 12, effects are missing or being killed. Verify gsap.registerPlugin(ScrollTrigger) runs client-side, useGSAP is given a scope, selectors actually match elements (class names/refs exist), and triggers are created after layout (fonts loaded, ScrollTrigger.refresh()).
Reduced motion: log matchMedia('(prefers-reduced-motion: reduce)').matches in dev. If a reduced-motion branch wipes out animations, restrict it to disabling only pinning/parallax/3D auto-motion/cursor, and keep gentle fades. Add the dev override ?motion=on (and localStorage.forceMotion="1") that forces full motion.
Hidden-state bugs: check whether elements are animated from hidden states that never complete, or whether animations are applied to elements that are already in their end state (so nothing is visible to the eye).
Motion usage: grep for from "motion/react". List every component that uses it. Almost none means that is the bug.
Dev overlay: the Next.js dev indicator ("N" bubble) repeating down the left edge of full-page screenshots is just a screenshot artifact of a fixed element. Ignore it, but do not confuse it with the site's own UI.

Add a dev-only debug HUD (bottom-left, small glass chip, only when NODE_ENV==='development') showing live: Lenis: on/off · scrollY · ScrollTriggers: N · Canvas: N · Motion: full/reduced. This lets the reviewer see at a glance that the stack is alive.

2. SIZE & SPACING CALIBRATION (exact limits; do not exceed)

The reference design at 1440px wide has a ~1200px content width, an H1 about 56-64px, section titles about 36-42px, and sections separated by about 72-96px. Match that. Premium means restrained and precise, not giant.

Container: max-w-[1200px] mx-auto px-5 sm:px-8 (no larger).

Type scale (hard caps, use clamp):

Role	Size	Weight	Line-height	Tracking
H1	clamp(2.25rem, 1.4rem + 2.6vw, 3.75rem) → max 60px	800	1.08	-0.025em
H2	clamp(1.75rem, 1.2rem + 1.6vw, 2.5rem) → max 40px	700	1.15	-0.02em
H3/card title	1.0625-1.25rem (17-20px)	700	1.3	-0.01em
Body lg (hero sub)	1.0625-1.125rem	400	1.6	0
Body	0.9375-1rem	400	1.65	0
Small/caption	0.8125-0.875rem	500	1.5	0
Eyebrow	0.75rem, uppercase	700	1	0.14em
Price	1.875-2.25rem	800	1	-0.02em
H1 must fit in 3 lines on desktop ("Expert Service for / AC & Home Appliances at / Your Doorstep") at max-w-[16ch]-ish via a ~620px max width; 4 lines max on mobile. H2s must fit in 2 lines max on desktop (set a max-w-[22ch] or ~560px width). Use text-wrap: balance on headings.
Never use negative tracking stronger than -0.025em. Never let words visually touch.

Spacing (hard values):

Section padding: py-16 md:py-20 lg:py-24 (64/80/96px). Not larger. Hero: pt-28 pb-20 lg:pt-32 lg:pb-28.
Section header block margin-bottom: mb-10 lg:mb-12 (40-48px). Eyebrow→H2: mb-3. H2→paragraph: mb-4.
Grid gaps: gap-5 lg:gap-6. Card padding: p-5 lg:p-6.
Component sizes: buttons h-11 lg:h-12 px-6 (text 0.9375rem); icon tiles 40-48px; avatars 40px; step circles 56-64px.
Card heights are content-driven (no giant min-heights): package card illustration area 150-170px; service card aspect 4/4.4 with a 120-140px illustration; review card p-6.
Dark "Why maintenance" banner: padding p-8 lg:p-12, visual max 380px tall.
Final CTA band: py-14 lg:py-16. Footer: pt-16 pb-8.
Total page height target at 1440px: roughly 5,200-6,200px (the current build is far taller). If your result is much taller, you are still too big.

Layout (keep it balanced):

Hero: 2 columns lg:grid-cols-[1.1fr_0.9fr], items-center, gap 48-64px; the 3D stage ~520px tall on desktop, 340px on mobile. The glass "10+ Years" badge floats near the 3D stage's top-right (inside the viewport, never clipped).
Offers: header row (left title block, right "View All Packages" button), then 4 equal cards. Services: header row, then 4 cards in a single row at ≥1024px, 2×2 at tablet, 2×2 compact or snap-scroll on mobile. Don't leave a row where the last card is cut off by overflow.
How It Works: header, then 5 evenly spaced steps with the connector line. Reviews: a header block above the carousel (not squeezed to its left), showing ~2.5 cards on desktop. FAQ: left sticky intro (H2 max 2-3 lines), right accordion; don't let the H2 break into one word per line.
Verify no section has more than ~120px of empty space above or below its content, and nothing overflows horizontally.
3. GLASSMORPHISM SYSTEM (must be clearly visible)

Create a reusable glass utility layer in globals.css (Tailwind @layer components) and a <GlassCard> component:

css
.glass {            /* light glass, on gradient/blue backgrounds */
  background: linear-gradient(135deg, rgba(255,255,255,.72), rgba(255,255,255,.38));
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid rgba(255,255,255,.65);
  box-shadow: 0 8px 32px rgba(15,27,92,.10), inset 0 1px 0 rgba(255,255,255,.8);
}
.glass-dark {       /* on navy sections */
  background: linear-gradient(135deg, rgba(255,255,255,.12), rgba(255,255,255,.04));
  backdrop-filter: blur(20px) saturate(140%);
  border: 1px solid rgba(255,255,255,.18);
  box-shadow: 0 12px 40px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.25);
}

Glass only reads as glass if there is something colorful and moving behind it. Therefore:

Hero and key sections get a rich backdrop: large blurred gradient orbs (blue #2f6bff, cyan #38bdf8, a touch of violet #8b5cf6, soft red #ff4d5e) at 40-60% opacity, blur-3xl, slowly drifting (GSAP/CSS, loop 14-22s). Add a faint grid/noise overlay. Without orbs the glass is invisible, so do not skip this.
Apply glass to: header (becomes glass on scroll), the hero badge and "10+ Years" chip, the trust strip, package cards (frosted with a gradient border that brightens on hover), service cards, the review cards, the FAQ items container, the booking modal, the mobile menu, the dev HUD, the floating action buttons, and every chip on the 3D stage ("Turbo cooling ON").
In the navy "Why maintenance" banner, the benefit list items and the visual's frame use .glass-dark, with internal glowing blobs behind.
Add a specular highlight to glass cards: a radial gradient overlay following the cursor (Motion useMotionValue), plus a 1px gradient border (mask trick or border-image).
Check the contrast of text over glass (AA).
4. THE REQUIRED VISIBLE EFFECTS MANIFEST

Implement all of these. Each must be noticeable within the first 10 seconds of using the page, and README.md must list file paths for each. Use useGSAP({ scope }), gsap.matchMedia(), and keep animation to transform/opacity.

4.1 LENIS: smooth scroll (visible)
Provider mounted in layout.tsx: lerp: 0.085, synced with GSAP's ticker; exposes useLenis. Anchor links use lenis.scrollTo(..., {offset:-88, duration:1.3}).
Visible companions: a top scroll-progress bar (gradient, GSAP scrub), a back-to-top button, and a scroll-velocity marquee (speed and skew respond to scroll velocity).
4.2 R3F / THREE: live 3D hero (visible)
The hero's right column is a real <Canvas> (container h-[340px] md:h-[440px] lg:h-[520px], transparent background). Contents:
A procedural glossy white split-AC (RoundedBox, MeshPhysicalMaterial with clearcoat, a louver flap that gently opens, a pulsing LED, branded text), lit by key + blue rim lights and Environment + Lightformers, plus ContactShadows.
Airflow: ~600-1200 instanced cyan/blue particles (or a curl-noise shader) streaming from the louver in flowing curves, additive blending, clearly visible against the light background.
Motion: the unit floats (Float), follows the pointer with damped rotation (±14°), reacts to scroll via a shared scrollProgress ref (rotate/translate; airflow intensifies), and click/tap toggles "Turbo Cool" (burst of particles, a ring shockwave, and a Motion-animated glass chip "Turbo cooling ON").
Orbiting glass UI chips around the unit (HTML via drei <Html> or DOM overlay) showing "24°C", "Same-day service", "90-day warranty", each floating with a slightly different phase.
Second canvas in the dark banner: a cutaway AC with a spinning fan (speed tied to the pinned section's progress) and filter panels that go from dusty to clean.
Remove any flat hero background photo. If WebGL truly fails, show the fallback and log why.
4.3 GSAP + SCROLLTRIGGER (visible)
Hero load timeline (~1.5s): header drops in; badge slides; H1 reveals line-by-line (custom SplitLines, mask + yPercent:110→0, stagger .08); "Your Doorstep" gradient sweep; subcopy/CTAs/proof stagger; number count-up (5,000+, 4.8); glass badge back.out(1.7); 3D stage fades/scales in.
Hero scroll scrub: text parallax up/fade, 3D unit rotates and moves, orbs drift at different rates.
Batch card reveals on Offers/Services/Reviews/Steps (ScrollTrigger.batch, stagger .1, y:48→0, scale:.96→1, opacity).
Pinned "Why maintenance" sequence (desktop): pin:true, scrub:1, end:"+=1400"; as progress advances the visual rotates/scales, fan speeds up, light shifts warm→cool, and the four benefits light up one by one. Mobile: plain reveals, no pin.
How It Works: the SVG connector draws itself on scroll (strokeDashoffset), and each step's circle activates (scale, fill, glow ring) as it's reached.
Parallax layers: Charminar skyline in 3 depth layers, background orbs, decorative shapes.
Marquee between Services and Why maintenance with velocity-reactive speed/skew.
Section heading reveals with the eyebrow line scaling in.
ScrollTrigger.refresh() after fonts/images; target ≥ 14 ScrollTriggers at runtime.
4.4 MOTION (import { motion, AnimatePresence, useScroll, useSpring, useMotionValue, useTransform, LayoutGroup } from "motion/react") (visible)
Header: glass-on-scroll, a shared-layout sliding active pill (layoutId), an animated Services dropdown (AnimatePresence), and a full-screen mobile menu with staggered links.
Magnetic buttons (springs) + a shine sweep on primary CTAs.
3D-tilt package cards with a cursor-following specular highlight and a rolling-digit price on first view.
Reviews carousel: drag="x" with spring snap, arrows, a stretching active-dot pill, auto-advance (pausing on hover), and sequential star fill.
FAQ accordion: animated height, plus→cross morph, one open at a time.
Booking modal: a backdrop-blur fade, a spring scale-in dialog, staggered fields, and an animated check on success; focus trap + Esc.
Custom cursor (fine pointer only): a dot + a springy ring that grows over interactive elements and shows "Book" on CTAs.
Floating WhatsApp/call buttons with a delayed spring-in and a pulsing ring (glass).
Ownership rule: GSAP = scroll-linked timelines; Motion = hover/tap/drag/mount/layout. Never animate the same property on the same element with both.
4.5 Extra polish (cheap but premium)

Gradient-text shimmer on "Your Doorstep", animated gradient borders on hover, a subtle grain overlay (3%), brand-blue selection color, custom scrollbar, and smooth 200-300ms color/transform transitions on all interactives. A ≤1s preloader that fades out (never blocking content for crawlers; skip on repeat visits).

5. ROBUSTNESS & ACCESSIBILITY
prefers-reduced-motion: disable pinning, parallax, marquee, custom cursor, 3D auto-motion and Lenis smoothing; keep short fades. The dev override ?motion=on forces full motion.
No flash of invisible content: set hidden initial states inside useGSAP/effects (not in static CSS) so content shows if JS fails.
Hydration-safe; no window use during render; no console errors/warnings.
Keyboard-accessible nav/carousel/accordion/modal; ARIA labels on icon buttons; canvases aria-hidden; one <h1>; skip link; AA contrast, including over glass.
Keep Lighthouse mobile Performance ≥ 85: cap DPR at 1.75, pause the canvas when off-screen, instance particles, lazy-load the second canvas near view, and use will-change sparingly.
6. WHAT TO DELETE / SIMPLIFY
Delete oversized heading classes, extra-large py-*/min-h-* values, and oversize illustration containers that inflate the page.
Delete the flat hero background image and any fake "animation" that is just a static SVG arc.
Prefer a smaller number of excellent effects over many broken ones, but every technology must be visibly present.
7. QUALITY BAR (self-review before the gate)

Open the page at 1440×900 and ask: Does it feel like a polished, compact, premium SaaS/product site? Is the hero a single balanced viewport with a live 3D scene? Can I see frosted glass over colored orbs? Does scrolling glide and trigger obvious reveals? Does the pinned sequence feel cinematic? If any answer is no, keep iterating.

8. FILES TO TOUCH (expected)

globals.css (tokens, glass, type, Lenis CSS), tailwind config/theme, layout.tsx, SmoothScrollProvider.tsx, lib/gsap.ts, HeroScene.tsx/ACUnit.tsx/Airflow.tsx/CutawayScene.tsx, all section components, GlassCard.tsx, DebugHUD.tsx, SplitLines.tsx, MagneticButton.tsx, CustomCursor.tsx, Marquee.tsx, BookingModal.tsx, README.md, DIAGNOSIS.md.

9. VERIFICATION GATE (automated with Playwright, evidence required)

Run the dev server; use Playwright Chromium with ?motion=on. Save everything to /audit/.

Runtime proof (window.__debug in dev): lenis===true, document.documentElement.classList.contains('lenis'), ScrollTrigger.getAll().length ≥ 14, document.querySelectorAll('canvas').length ≥ 1 on load (≥ 2 when the banner is in view), and the hero is not using the fallback. Print the values.
Smoothness: dispatch a wheel event and sample scrollY over ~20 frames; it must ease (monotonic and non-instant), not jump.
Scroll frames: screenshots at scroll 0/15/30/45/60/80/100% at 1440×900 and 390×844. Frames must visibly differ in animation state (hero parallax, card reveals, pinned progress, drawn line, marquee).
Interaction proof: move the pointer over the hero (the 3D rotation changes: compare two screenshots), click the unit (the "Turbo cooling ON" chip appears), hover a package card (tilt/highlight changes), open the booking modal, swipe/drag the reviews carousel.
Glass proof: assert that computed backdrop-filter is not none on ≥ 8 elements (header, trust strip, package cards, etc.) and that the hero has ≥ 3 blurred gradient orbs behind them.
Size proof: computed H1 font-size ≤ 60px at 1440; H2 ≤ 40px; section vertical padding between 64 and 96px; full-page height at 1440 between ~5,000 and ~6,500px; H1 ≤ 3 lines; no H2 over 2 lines; no horizontal overflow at 360/390/768/1024/1440/1920.
Reduced motion: emulate reduce; confirm calm but usable (no pin/parallax/cursor).
Build health: npm run build and npm run lint clean; zero console errors/hydration warnings; Lighthouse mobile Performance ≥ 85 and Accessibility ≥ 95 (real numbers).

If anything fails, fix and re-run. Do not claim success on unverified items.

10. EXECUTION ORDER
Phase 0: diagnosis (§1) + debug HUD + fix root causes (Lenis, GSAP, fallback gating, reduced-motion).
Phase 1: calibrate type/spacing/layout (§2) with no animation dependency; compare to the reference proportions.
Phase 2: glass system + orbs (§3).
Phase 3: R3F hero + cutaway (§4.2).
Phase 4: GSAP/ScrollTrigger (§4.3), then Motion (§4.4), then polish (§4.5).
Phase 5: accessibility/robustness (§5), then the verification gate (§9) and the fix loop.
Phase 6: README update (library ownership, effect-to-file map, how to tune/disable effects).
11. FINAL REPORT

Provide: (a) the root causes found in DIAGNOSIS.md and how each was fixed, (b) a table of effects with file paths, (c) the __debug output, (d) before/after screenshots and scroll-frame paths, (e) the measured sizes (H1/H2/section padding/page height), (f) Lighthouse numbers, (g) known limitations. Keep it concise.

12. GUARDRAILS
Don't add libraries beyond the stack (small utilities already installed are fine).
Don't fake effects (no static images or GIFs standing in for 3D/animation).
Don't exceed the size caps in §2 for any reason.
If an API changed (Next 15/16, Tailwind v4, Motion, R3F v9, Lenis), read the current docs and adapt.