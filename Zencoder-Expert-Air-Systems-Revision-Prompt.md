ZENCODER AGENT PROMPT (REVISION): Fix Layout + Make the Animation Stack Genuinely Visible
0. CONTEXT & MISSION

You are working inside an existing Next.js (App Router, TypeScript, Tailwind) project for Expert Air Systems (AC & home appliance service, Hyderabad). A first implementation exists, but review feedback says:

The design looks compressed. Spacing, proportions and visual hierarchy are off.
The site feels static. There are no noticeable animations, scroll effects, 3D, or smooth scrolling, even though GSAP + ScrollTrigger, Motion, Three.js + React Three Fiber, and Lenis are in package.json.

Your job is to audit the whole codebase, fix the layout, and make every requested technology genuinely work and be clearly visible in the browser. A dependency that is installed but not visibly used counts as a failure. Do not rebuild from scratch. Keep the content, data file, routes and component structure where sensible, but rewrite any component, style, or provider that is wrong. Work in phases and, after each phase, run npm run build and npm run lint, then print a 3-5 line summary.

Do not report completion until every item in the Verification Gate (§9) passes, with evidence.

1. STEP ONE: AUDIT (do this before changing anything)

Read the code and write AUDIT.md (short, bullet form) answering each question with the file path and a verdict (OK / BROKEN / MISSING):

Animation wiring

Does SmoothScrollProvider exist, is it a client component, and is it actually mounted in app/layout.tsx around {children}? Is exactly one Lenis instance created (check React Strict Mode double-mount)?
Is Lenis synced to GSAP (lenis.on('scroll', ScrollTrigger.update), gsap.ticker.add(t => lenis.raf(t*1000)), gsap.ticker.lagSmoothing(0))?
Is html { scroll-behavior: smooth } set in CSS? Remove it. It conflicts with Lenis. Is the Lenis CSS (html.lenis, html.lenis body { height: auto }, .lenis.lenis-smooth { scroll-behavior: auto !important }, .lenis-stopped { overflow: hidden }) included?
Is gsap.registerPlugin(ScrollTrigger) called once, client-side only (lib/gsap.ts)? Do components use useGSAP with a scope ref and clean up?
Does any component use motion from "motion/react"? List them. If the answer is "almost none", that is the problem to fix.
Is the R3F <Canvas> rendered anywhere in the hero? (The current hero shows a flat photo-style background and no 3D canvas. Verify and fix.) Is the canvas parent given an explicit height? Is it loaded via next/dynamic with ssr: false?
Is a prefers-reduced-motion check disabling everything? If the reviewer's OS has "reduce motion" on, the whole site would look static. Keep reduced-motion support, but make it degrade to short, gentle fades (not nothing), and add a dev-only override (?motion=on query param, or localStorage.forceMotion = "1") so animations can always be verified.
Are initial/hidden animation states set up so elements aren't permanently stuck at opacity: 0 or already in their final state before GSAP runs?

Layout/visual

List every spacing, typography and proportion defect you can find (use §2-§3 as the checklist). Take full-page screenshots at 1440px and 390px with Playwright (npx playwright install chromium if needed) and save to /audit/before-*.png.

Fix everything you find. Keep AUDIT.md updated with "FIXED" notes.

2. LAYOUT, SPACING & HIERARCHY FIXES (the "compressed" problem)

Known defects visible in the current build. Fix all of them:

2.1 Typography is crushed
Headings currently use extreme negative letter-spacing, so words visually merge ("Helpful answers, before you book." and "Expert Service for AC & Home Appliances at" look glued together). Set display headings to letter-spacing: -0.02em at most, word-spacing: normal, line-height: 1.05-1.12. Body copy: letter-spacing: 0, line-height: 1.65.
Use a proper type scale with fluid clamp():
H1: clamp(2.75rem, 5.2vw + 1rem, 5.5rem), weight 800
H2: clamp(2rem, 3vw + 1rem, 3.5rem), weight 700-800
H3 / card titles: 1.25-1.5rem, weight 700
Body large: 1.125-1.25rem; body: 1rem; small: 0.875rem
Eyebrow: 0.75rem, uppercase, letter-spacing: 0.14em, weight 700
Keep heading line lengths to a max of about 16-18ch (max-w-[18ch] or text-balance) so hierarchy is clear. Use text-wrap: balance for headings, text-wrap: pretty for paragraphs.
Load fonts properly via next/font (Display: Plus Jakarta Sans or Manrope; Body: Inter). Verify the fonts actually apply (inspect computed styles).
2.2 Vertical rhythm and spacing
Define spacing tokens and use them everywhere: section padding py-24 md:py-32 lg:py-40 (96/128/160px). Currently sections are only about 60-80px apart. Inner gaps: heading-to-grid mb-14 lg:mb-20; card grid gap gap-6 lg:gap-8; eyebrow-to-heading mb-4; heading-to-paragraph mb-6.
Container: max-w-[1280px], horizontal padding px-5 sm:px-8 lg:px-10. Content must not touch the viewport edges at any width.
Stop cramming section intro + 4 cards into one row. In "Current Offers" and "Our Services", the intro column is too narrow and the cards are tiny. Use this layout: Row A: a two-column header (left: eyebrow + H2 + paragraph, right: aligned "View All Packages" button on desktop). Row B: the card grid, full container width (4 cols ≥1280px, 2 cols ≥640px, horizontal snap-carousel <640px). Same pattern for "How It Works" and "Customer Reviews" (header row, then content row).
2.3 Hero proportions
Hero is a two-column grid (lg:grid-cols-[1.05fr_0.95fr]), min-height calc(100svh - header) (≥ 760px, ≤ 960px), content vertically centered, with pt-32 pb-40 so the trust strip overlaps the bottom edge without crowding the CTAs.
Left column: badge → H1 → subcopy (max-w ~52ch) → CTAs → social proof, with consistent gaps (badge mb-6, H1 mb-6, subcopy mb-10, CTAs mb-10).
Right column: the 3D canvas (see §5), not a background photo. Remove the flat photo-style hero background image. A soft layered gradient + blurred blobs is the background. Keep the floating glass "10+ Years of Experience" badge, positioned relative to the 3D stage with an offset (not clipped by the viewport).
Trust strip: a glass pill container, overlapping the hero/section boundary (-mt-16 lg:-mt-20), with py-6 px-8 and 4 equal columns with dividers; items have a 40px icon tile, a bold label, and a muted sublabel. Stack as a 2×2 grid on mobile.
2.4 Cards
Package/service cards: min-height ~420px, padding p-6 lg:p-7, illustration area at least 180-200px tall, with enough breathing room between illustration, title, description, price, and button (gap-4, price block mt-auto). Price is large (2.25-2.5rem, weight 800). Card radius 24-28px, 1px border --line, layered shadow. Equal heights in a row.
Service cards: aspect ratio about 4/5 or 1/1.05, large illustration (≥ 55% of the card), label + arrow button bottom-aligned.
Review cards: padding p-6 lg:p-8, quote text 1rem/1.7, avatar 48px, stars 16-18px, a verified-style tag below. Show about 2.3 cards on desktop (peek of the next one to hint at the carousel), 1.1 on mobile.
"Why Maintenance" dark banner: min-height ~420-480px, p-10 lg:p-16, rounded 32px, with a large central visual (≥ 420px wide) and a spacious checklist (gap-5, 44px icon tiles).
How It Works: 5 columns with a visible connector line, 72-80px icon circles, titles 1.0625rem bold, description 0.9375rem muted, gap-8. Vertical timeline on mobile.
FAQ: a two-column layout where the left column is sticky (lg:sticky lg:top-32) with a heading, paragraph and phone link, and the right column holds accordion items with py-6 padding, 1.125rem question text, and a smooth height animation (Motion). Do not leave a huge empty left column. Fill it with the sticky block plus a small "Still have questions?" mini-card.
Final CTA: min-height ~360px, py-20, a large, detailed Charminar skyline SVG (≥ 340px wide, layered in 2-3 depth planes for parallax), the heading at H2 scale, buttons aligned right on desktop and stacked on mobile.
Footer: pt-20 pb-10, 4-column grid with gap-12, headings in white 600, links py-1.5 muted (white/70) with hover color shift.
2.5 Polish
Consistent radii scale (12/20/28/32), consistent shadow scale (3 levels), 1px hairlines, and a subtle 3-4% noise overlay. Alternating section backgrounds (white, ice-50, white, navy) to create rhythm and clear section boundaries.
Verify contrast (WCAG AA) for white on navy, white on red, and muted text on ice backgrounds.
No horizontal scroll at any width from 360 to 1920. Test 360, 390, 768, 1024, 1280, 1440, 1920.
3. LENIS (smooth scroll) must be unmistakably working
Implement SmoothScrollProvider (client) mounted in layout.tsx:
ts
const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true, anchors: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

Guard against Strict Mode double-init (store the instance in a ref and destroy it in cleanup). Provide useLenis() context.

Import the Lenis base CSS in globals.css and delete scroll-behavior: smooth.
Anchor links (#packages, #why-us, etc.) call lenis.scrollTo(target, { offset: -96, duration: 1.4, easing: easeOutExpo }).
Add a top scroll-progress bar (GSAP-scrubbed scaleX, gradient navy→red) and a section-aware active nav pill (ScrollTrigger-based, with the pill moving between links using Motion layoutId).
Add a "back to top" button that appears after 1 viewport and scrolls via Lenis.
Result the reviewer should feel: wheel scrolling has inertia and glide, not native stepping.
4. GSAP + SCROLLTRIGGER (required, visible effects)

Use useGSAP with scope refs and gsap.matchMedia() for desktop/mobile/reduced-motion variants. Required effects (every one must be present and visible):

Hero intro timeline (on load, ~1.6s total): header drops in; badge fades/slides; H1 reveals line by line (write a small SplitLines helper: wrap lines/words in overflow-hidden spans and animate yPercent: 110 → 0 with stagger 0.08 and power4.out); "Your Doorstep" gradient text sweeps in via clip-path/background-position; subcopy, CTAs, and social proof stagger up; stats count up (5,000+, 4.8); the glass badge scales in with back.out(1.7); the 3D canvas fades/scales in last.
Hero scroll-out (scrub): as the user scrolls the first viewport, the hero text parallaxes up and fades slightly while the 3D unit moves/rotates (drive a shared progress value consumed by R3F useFrame).
Section reveals: every section's eyebrow line scales in from the left, headings reveal line-by-line, paragraphs and buttons fade up. Use ScrollTrigger batches (ScrollTrigger.batch) for card grids with a stagger of 0.1s and a y: 60 → 0, opacity 0 → 1, slight rotateX/scale: .96 → 1.
Trust strip: slides up over the hero boundary with its four items staggered in, icons "pop".
Why Maintenance, a pinned scrub sequence (desktop): pin: true, scrub: 1, end: "+=1600". As progress advances: the AC cutaway visual scales/rotates, the fan spins faster, the airflow color shifts warm→cool, and the four benefits light up one by one (opacity, translateX, icon glow). On mobile, no pin; use simple reveals.
How It Works: the SVG connector line draws itself (strokeDashoffset, scrubbed to scroll); each step's icon circle activates (scale + fill + glow ring) when the line reaches it; text fades up. Vertical draw on mobile.
Parallax layers: hero decorative blobs, the Charminar skyline layers (3 depths at different speeds), and the section background gradients move at different rates (yPercent scrubbed).
Horizontal marquee of appliance names/benefits ("AC Service • Refrigerator Repair • Washing Machine • Geyser • Same Day Service • 90-Day Warranty") between Services and Why Maintenance, with scroll-velocity-reactive speed (use Lenis velocity or ScrollTrigger self.getVelocity()).
Call ScrollTrigger.refresh() after fonts and images load and on Lenis/resize changes. No ScrollTrigger leaks (use useGSAP's auto cleanup).
5. THREE.JS + REACT THREE FIBER (the hero must have a real, visible 3D scene)

Build/repair components/three/HeroScene.tsx and render it in the hero's right column (next/dynamic, { ssr: false }, with a skeleton while loading and SceneFallback if WebGL fails). The user must see a rotating/floating 3D AC unit with glowing airflow in the hero. Remove the flat background photo.

<Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.2, 7], fov: 32 }} gl={{ alpha: true, antialias: true }}> inside a container with an explicit height (h-[420px] sm:h-[520px] lg:h-[640px] w-full). Transparent background.
ACUnit (procedural, no external assets): a rounded white glossy body (RoundedBox from drei with a MeshPhysicalMaterial: clearcoat, roughness 0.25), a darker louver slot with an animated flap (opens/closes slightly), a small LED that pulses, a front display strip, and the "Expert Air Systems" brand text (drei Text or canvas texture). Add ContactShadows/soft ground glow. Lighting: key + rim light (blue tint) + Environment with Lightformers (avoid remote HDRI dependence).
Airflow: an instanced particle/ribbon system (or a custom shaderMaterial with curl noise) streaming from the louver downward/outward, cyan→blue with additive blending; speed and density controlled by the scroll progress and by pointer proximity. It must be clearly visible against the light background (use a saturated blue/cyan, with a bloom-like glow via a larger low-opacity layer; avoid heavy post-processing).
Interaction: damped pointer-follow rotation (±12°), a gentle Float, and click/tap on the unit toggles "turbo cool" (airflow intensifies, a ring-pulse shockwave, a small UI chip "Turbo cooling ON" animated with Motion). Cursor shows pointer on hover.
Scroll coupling: useFrame reads a shared scrollProgress ref set by GSAP ScrollTrigger (hero scrub) to rotate/translate the unit and ramp the airflow.
Second 3D accent: in the "Why Maintenance" banner, a smaller R3F canvas with a stylized AC cutaway: a spinning fan (speed tied to the pinned sequence progress), filter mesh panels that "clean" (dusty→clear material color), and floating cool-air particles.
Perf & safety: pause rendering when off-screen (IntersectionObserver + frameloop="demand"/"never"), cap DPR, dispose on unmount, error boundary + fallback (static gradient illustration with CSS-animated airflow) for no-WebGL / low-power / reduced-motion.
6. MOTION (framer-motion successor) (required, visible UI interactions)

Import from "motion/react" (motion, AnimatePresence, useMotionValue, useSpring, useTransform, useInView, LayoutGroup). Required:

Header: shrink and blur on scroll (useScroll/useMotionValueEvent), the active-link shared-layout pill (layoutId="nav-pill"), a Services dropdown with AnimatePresence (fade + y + scale), and a full-screen mobile menu with staggered link entrance.
Buttons: MagneticButton (springs toward the cursor), a press scale, arrow slide on hover, and a shine sweep on primary CTAs.
Package cards: 3D tilt toward the cursor (rotateX/rotateY via useSpring) with a moving radial highlight, lift + glow on hover, a rolling-number price flourish on first view, and a shimmer loop on the "Most Booked" tag.
Service cards: hover reveals (image scale, arrow button fills navy and rotates 45°, the label shifts up). Cards whileInView entrance is NOT needed if GSAP handles it. Do not double-animate the same element with both libraries.
Reviews carousel: a draggable track (drag="x" with constraints, spring snap), prev/next buttons, animated dots with an active "pill" stretch, auto-advance every 6s pausing on hover/focus, and AnimatePresence for the active review emphasis. Stars fill in sequence when in view.
FAQ accordion: animated height (animate={{ height: "auto" }}), a plus→cross icon morph, and content fade. Only one is open at a time.
Booking modal: AnimatePresence backdrop blur + a dialog scale/spring-in, a staggered form-field entrance, an animated success checkmark (path draw), focus trap, and Esc to close.
Floating action buttons: WhatsApp/call buttons bounce in after 2s, with a pulsing ring on WhatsApp.
Custom cursor (desktop, fine pointer only): a dot + a trailing ring (useSpring) that expands over links/buttons and shows "Book" text on CTAs. It is hidden on touch.

Rule: GSAP owns scroll-linked and timeline work; Motion owns hover/tap/mount/unmount/layout/drag. Never animate the same CSS property on the same element with both.

7. ADDITIONAL "PREMIUM FEEL" DETAILS
Subtle animated gradient mesh/blobs behind the hero (CSS/GSAP, low-cost), with a 3% grain overlay.
Text selection color in brand blue; custom scrollbar styling; focus rings in brand blue.
Image/illustration hover micro-interactions; smooth color transitions (duration-300, ease-out) on all interactive elements.
A short preloader/intro (≤ 1.2s: logo mark draw + progress), which must not delay LCP or content for crawlers (render the content in the DOM and overlay it, fading out). Skip on repeat visits (sessionStorage).
Keep everything performant: animate transform/opacity only, use will-change sparingly, and avoid layout thrash.
8. ACCESSIBILITY & ROBUSTNESS
Honor prefers-reduced-motion: disable Lenis smoothing, pinning, parallax, marquee, 3D auto-motion, and the custom cursor. Show simple opacity fades instead, so the page is still polished but calm. Include the dev override from §1.
No flash of invisible content: if JS fails or is slow, content remains visible (set hidden initial states from JS via gsap.set/gsap.from inside useGSAP, or add a js class on <html> before applying hidden styles).
Keyboard accessible nav/carousel/accordion/modal, ARIA labels on icon buttons, the 3D canvas marked aria-hidden, one <h1>, and a skip link.
Hydration-safe (no window access during render; guard with effects). No console errors or warnings.
9. VERIFICATION GATE (mandatory, provide evidence for each)

Run the dev server and use Playwright (Chromium) to verify, saving artifacts to /audit/:

Libraries live check: add a dev-only helper (window.__motionDebug, enabled in development only) that reports { lenis: boolean, lenisScroll: number, scrollTriggers: ScrollTrigger.getAll().length, canvasCount: document.querySelectorAll('canvas').length, motionComponents: number }. Print the values in your final report. Required: lenis = true, scrollTriggers ≥ 12, canvasCount ≥ 1 (hero) and ≥ 2 once the Why Maintenance section is near view.
Scroll test: programmatically scroll through the page in steps of ~400px with short waits and capture screenshots at 0%, 15%, 30%, 45%, 60%, 80% and 100% (at 1440×900 and 390×844). Confirm visually that different animation states appear (hero parallax, staggered cards, pinned sequence progress, drawn connector line).
Smoothness check: confirm that wheel scrolling produces eased, non-instant scroll movement (sample window.scrollY over several frames after a wheel event and show it interpolating rather than jumping).
Hero 3D check: a screenshot proving the 3D AC and airflow render; the pointer-move test changes the unit's rotation; click toggles turbo mode.
Layout check: before/after full-page screenshots at 1440 and 390; no horizontal overflow (document.documentElement.scrollWidth <= innerWidth); spacing matches §2 (programmatically assert section vertical padding ≥ 96px on desktop).
Reduced-motion check: emulate prefers-reduced-motion: reduce, confirm the page is calm but fully usable with gentle fades and no pin/parallax/cursor.
Build health: npm run build and npm run lint have zero errors; no console errors/hydration warnings in the browser; Lighthouse mobile Performance ≥ 85 (report the real number; if below, reduce the 3D cost and say what you changed), Accessibility ≥ 95.

If any check fails, fix and re-run. Do not claim success on unverified items.

10. EXECUTION ORDER
Audit → AUDIT.md + "before" screenshots.
Foundation fixes: tokens, fonts, typography scale, spacing system, container, section templates, remove scroll-behavior: smooth, fix Lenis provider + GSAP sync, scroll-progress bar.
Layout rebuild per section (§2) until the static design looks balanced and premium, with no animation dependence.
R3F hero (§5) with fallback, then the cutaway accent.
GSAP/ScrollTrigger layer (§4).
Motion layer (§6) + custom cursor + modal/menu/accordion/carousel.
Polish (§7), accessibility/reduced-motion (§8).
Verification gate (§9) and the fix loop.
Update README.md: an architecture note describing which library owns what, how to tune the animations, and how to disable effects.
11. FINAL REPORT FORMAT

Provide: (a) a bullet list of defects found and fixed, (b) a table of each required effect with its file path (proof it exists), (c) the debug-helper output, (d) before/after screenshot paths, (e) Lighthouse numbers, (f) any known limitations. Keep it concise.

12. GUARDRAILS
Do not remove or rewrite working content/copy in src/data/site.ts except to fix mistakes.
Do not add libraries beyond the specified stack (small utilities already installed are fine).
Do not fake the effects (no static screenshots/GIFs standing in for 3D or animation). Everything must run live.
If a library API changed (Tailwind v4, Motion, R3F v9, Next 15/16), read the current docs and adapt rather than forcing outdated patterns.
Prefer fewer, bolder, well-executed effects over many half-working ones, but every technology listed above must be visibly present.