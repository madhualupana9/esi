# Expert Air Systems

A responsive Next.js App Router landing page for Expert Air Systems, serving Himayatnagar and surrounding areas in Hyderabad.

## Requirements and commands

Use Node.js 20.9 or newer and npm.

- `npm install` installs dependencies.
- `npm run dev` starts the local development server.
- `npm run build` creates a production build.
- `npm run start` serves the production build.
- `npm run lint` runs ESLint.
- `npm run typecheck` runs strict TypeScript checking.

Set `NEXT_PUBLIC_SITE_URL` to the production origin before deployment. It is used for canonical metadata, sitemap, robots and structured data; the local default is `http://localhost:3000`.

## Project map

- `src/app/layout.tsx` contains fonts, metadata and LocalBusiness, Service, AggregateRating and FAQ structured data.
- `src/app/page.tsx` composes the page and smooth-scroll provider.
- `src/app/globals.css` contains the visual tokens, responsive layouts and reduced-motion rules.
- `src/data/site.ts` is the typed source for customer-facing content, service data, labels, links and booking-form copy.
- `src/components/landing/Landing.tsx` implements the landing-page sections and client interactions.
- `src/components/providers/SmoothScrollProvider.tsx` synchronizes Lenis with GSAP and controls the page progress indicator.
- `src/lib/schema.ts` defines shared booking validation for the client and API.
- `src/app/api/book/route.ts` validates and accepts booking requests.
- `public/images/hero-ac-room.png` is the locally generated hero artwork. No external stock imagery is loaded.

## Editing content and visuals

Edit copy, pricing, FAQs, reviews, service labels, contact details and booking options in `src/data/site.ts`. Layout and colors live in `src/app/globals.css`. The hero artwork is a local generated raster image at `public/images/hero-ac-room.png`; replace that asset while preserving its path, or update the image source in the Hero section.

The current hero uses the generated image with CSS airflow and a static appliance illustration rather than mounting a WebGL scene. The R3F and Three.js dependencies are included, but the landing page does not currently load a GLB model. To add one, create a client-only scene component under `src/components/three`, load the model with Drei's `useGLTF`, dynamically import that scene with server rendering disabled, and keep the current local image as its poster/fallback for reduced-motion, unsupported-WebGL and low-power devices. Keep the equivalent service description and actions in regular page markup.

## Booking endpoint

The booking form validates name, Indian mobile number, service, preferred date/time and address with the shared Zod schema, then posts JSON to `/api/book`. The route validates the payload and currently returns a success response while logging only the requested service and preferred slot. Requests are not persisted or forwarded yet.

TODO: connect the route to an authorized booking destination such as email, Google Sheets or a WhatsApp Business API, and add appropriate consent, retention and delivery-failure handling before collecting real customer requests.

## Motion and interaction boundaries

- Lenis owns smooth scrolling and is synchronized with GSAP's ticker.
- GSAP and ScrollTrigger drive the scroll-progress indicator.
- Motion powers the review carousel and booking-modal transitions.
- CSS handles the airflow treatment, responsive layout, card hover states and reduced-motion fallbacks.

The contact buttons use `tel:` and the supplied WhatsApp link. The mobile menu and booking flow use native dialog elements for keyboard dismissal and focus containment; the FAQ uses native disclosure controls.
