# Pre-change Audit — Expert Air Systems

## Animation wiring
- `src/components/providers/SmoothScrollProvider.tsx` — **BROKEN**: client component exists and creates one live Lenis instance with Strict Mode cleanup; GSAP ticker sync, `ScrollTrigger.update`, and ticker lag smoothing are present. The provider is mounted in `src/app/page.tsx`, not `src/app/layout.tsx`, and there is no `useLenis` API, velocity exposure, or offset-aware anchor integration.
- `src/app/globals.css` — **BROKEN**: `html { scroll-behavior: smooth; }` conflicts with Lenis. Required Lenis class CSS is missing.
- `src/lib/gsap.ts` — **BROKEN**: `ScrollTrigger` is registered at module evaluation time rather than behind a client-side registration guard. No page component uses `useGSAP` or scoped GSAP cleanup.
- `src/components/landing/Landing.tsx` — **BROKEN**: Motion is present for review-set transitions and booking dialog states only. Header, menu, FAQ, package/service cards, floating actions, and most interactive states do not use Motion. No active-link layout pill, animated dropdown, draggable carousel, or Motion FAQ accordion exists.
- `src/components/landing/Landing.tsx` and `src/components/three/` — **MISSING**: Hero renders `public/images/hero-ac-room.png` with CSS airflow ribbons; no React Three Fiber Canvas, procedural AC, turbo control, shared scroll progress, fallback, or maintenance Canvas exists. No `src/components/three/` directory was present at audit time.
- `src/app/globals.css`, `src/components/providers/SmoothScrollProvider.tsx`, `src/components/landing/Landing.tsx` — **BROKEN**: reduced motion sets all CSS animation and transition durations to near-zero and disables Motion transitions, rather than retaining gentle fades. No development `?motion=on`/localStorage override exists. No GSAP animation setup exists, so hidden animation states are not currently a concern; the existing hero CSS reveal is self-contained and other page content remains visible.
- `src/components/providers/SmoothScrollProvider.tsx` — **BROKEN**: a scroll progress bar is present, but there are no section reveal timelines, card batches, pinned maintenance sequence, process-line draw, parallax, or velocity-responsive marquee.

## Layout and visual hierarchy
- `src/app/globals.css` — **BROKEN**: desktop hero is 438px high (500px only at widths above 1500px), far below the requested 760–960px composition. It uses a full hero photo instead of a dedicated scene column.
- `src/app/globals.css` and `src/components/landing/Landing.tsx` — **BROKEN**: offers and services place their introduction in a narrow side column beside four cards, causing tiny cards and cramped copy. Section spacing is 43px top/20px bottom; service and process sections are reduced further.
- `src/app/globals.css` — **BROKEN**: heading letter spacing reaches `-.07em` on the hero highlight and `-.055em` on section titles; body line-height is 1.4–1.55 in key areas. Heading/body scale and text wrapping are too compact.
- `src/app/globals.css` — **BROKEN**: offer art is 98px tall and offer cards have no 420px minimum; service art is 112px tall; maintenance banner is 185px; process icons are 48px; review cards are 123px with 38px avatars; CTA is 177px. These proportions compress the major sections.
- `src/components/landing/Landing.tsx` — **BROKEN**: reviews show three cards in a grid and change sets with arrows/dots, rather than a draggable carousel with a desktop next-card peek. FAQ uses native `details`, has the first answer open, and does not use the requested sticky help block or animated single-open accordion.
- `src/app/globals.css` — **BROKEN**: mobile keeps tight vertical spacing and reduces service/review/CTA elements; the baseline screenshot shows dense, small typography and cramped sections at 390px.
- `src/app/layout.tsx` — **OK**: Plus Jakarta Sans and Inter are configured through `next/font`; metadata, `en-IN`, structured data, and the skip link exist.
- `src/data/site.ts` — **OK**: display copy, pricing, reviews, navigation, FAQ, and form strings are centralized and typed. Preserve existing content during revision.

## Baseline browser evidence
- Existing dev server: `http://localhost:3001/`, HTTP 200. Playwright Chromium screenshots captured before source changes at 1440×900 and 390×844.
- Screenshots: `audit/before-desktop.png`, `audit/before-mobile.png`.
- Captured browser console errors/warnings, uncaught page errors, and failed/HTTP ≥400 requests: none.
- Screenshot runner used Playwright installed in an isolated temporary directory; project dependencies were not changed.

## Revision status
- Audit completed before implementation changes. The only pre-existing untracked project file was `Zencoder-Expert-Air-Systems-Revision-Prompt.md`; it is user-provided and must be preserved.
- The baseline screenshots and this audit file are the only audit artifacts created so far. Findings will be marked **FIXED** only after implementation and verification evidence are available.
