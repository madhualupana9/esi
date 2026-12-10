# Repository Guidelines

## Project Structure & Module Organization

This directory currently contains the Expert Air Systems landing-page brief, but no application source or scaffold. The brief specifies a single-page Next.js App Router site using TypeScript, with page composition separated into layout, content sections, shared UI, providers, hooks, and utilities. Keep customer-facing copy and structured site data centralized in a typed data module rather than embedding it in components. The brief also calls for a procedural React Three Fiber hero scene with a static fallback, so the page should remain usable if WebGL is unavailable.

## Build, Test, and Development Commands

There is no dependency manifest or build configuration in the current directory, so no project commands can be run yet. The brief requests a production build and lint checks during implementation, but they cannot be run until scripts are introduced in the eventual scaffold. No test framework or single-test command is configured.

## Coding Style & Naming Conventions

The specified stack is Next.js App Router and strict TypeScript, with Tailwind CSS and CSS variables for design tokens. Keep the animation responsibilities distinct: Lenis handles scrolling, GSAP/ScrollTrigger handles scroll-linked sequences, Motion handles component interactions and transitions, and React Three Fiber owns the 3D scene. Avoid having multiple animation libraries control the same property. Use the brief's content-centralization and fallback requirements when implementing the page.

## Testing Guidelines

No tests or test conventions are present yet. The project brief requires the production build and lint checks after implementation phases; add or establish test tooling only when the application scaffold is introduced.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
