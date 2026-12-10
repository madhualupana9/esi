# Repository Guidelines

## Project Structure & Module Organization

This directory currently contains the Expert Air Systems landing-page brief, but no application source or scaffold. The brief specifies a single-page Next.js App Router site using TypeScript, with page composition separated into layout, content sections, shared UI, providers, hooks, and utilities. Keep customer-facing copy and structured site data centralized in a typed data module rather than embedding it in components. The brief also calls for a procedural React Three Fiber hero scene with a static fallback, so the page should remain usable if WebGL is unavailable.

## Build, Test, and Development Commands

There is no dependency manifest or build configuration in the current directory, so no project commands can be run yet. The brief requests a production build and lint checks during implementation, but they cannot be run until scripts are introduced in the eventual scaffold. No test framework or single-test command is configured.

## Coding Style & Naming Conventions

The specified stack is Next.js App Router and strict TypeScript, with Tailwind CSS and CSS variables for design tokens. Keep the animation responsibilities distinct: Lenis handles scrolling, GSAP/ScrollTrigger handles scroll-linked sequences, Motion handles component interactions and transitions, and React Three Fiber owns the 3D scene. Avoid having multiple animation libraries control the same property. Use the brief's content-centralization and fallback requirements when implementing the page.

## Testing Guidelines

No tests or test conventions are present yet. The project brief requires the production build and lint checks after implementation phases; add or establish test tooling only when the application scaffold is introduced.
