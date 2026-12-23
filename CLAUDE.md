# CLAUDE.md

Guidance for Claude Code (claude.ai/code) when working in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # dev server (Turbopack)
npm run build    # production build (also runs TypeScript)
npm run lint     # ESLint
npm run start    # serve the production build
node scripts/make-icons.mjs   # regenerate the favicon set from the Monoline
```

If `npm run dev` panics in a loop ("Failed to write app endpoint" naming a
route that no longer exists), Turbopack's persistent dev cache is stale after
routes were deleted or moved: stop the server, `rm -rf .next`, start again.

No test suite. Verification is visual: drive the built site and look at it
(Playwright screenshots of `npm run start` work well; port 3100 is often taken
by another local project).

## What this is

mikelmrad.dev, rebuilt in December 2026 to win freelance work: a dark,
luxury-minimal site for a front-end and mobile developer in Beirut.
**`docs/brief.md` is the spec and the source of truth**: read it before
changing anything, and keep it in step when a decision changes. The previous
site (a non-scrolling bento grid with a portfolio variant on
portfolio.mikelmrad.dev) is in git history before this rebuild.

- `/` landing: intro reveal, Hero, Work ribbon, Services, Contact.
- `/work/<slug>`: one project, prerendered, with its own metadata and preview.
- `/pricing`: services and prices, inclusions, Care plans, how I work, FAQ, Contact.
- `/stack`: York Press experience, stack, education, Contact.
- Arabic under `/ar` (every page above), mirrored.
- portfolio.mikelmrad.dev is retired: every path 308s to mikelmrad.dev.

Built on `main`. **Nothing is pushed until Mikel says so.**

## Stack

- Next.js 16.2.3 App Router, React 19, React Compiler on. Pages are
  prerendered on Vercel; never `output: "export"`, which drops the redirects.
- MUI 9 + Emotion, `styled()` only. **`styled()` needs a `"use client"` file**:
  Emotion uses context, which Server Components can't.
- next-intl 4 (`localePrefix: "as-needed"`), GSAP 3.15 (ScrollTrigger,
  SplitText and DrawSVG are all in the free `gsap` package), Lenis 1.3,
  React Three Fiber + drei for the ribbon only (to be lazy-loaded).
- Fonts via `next/font/google`: Funnel Display, Funnel Sans, Fragment Mono,
  IBM Plex Sans Arabic (never preloaded).

## Architecture

- **Routing.** `i18n/routing.ts` defines the locales; `proxy.ts` (Next 16's
  renamed middleware) runs the next-intl middleware. `next.config.ts` runs
  first and holds every redirect: the retired subdomain, the old site's
  `/work`, `/about`, `/contact` (and their `?lang=ar` forms), and the CV's old
  path. An Arabic browser hitting `/` on its first visit is sent to `/ar`
  (proxy.ts, `mm-seen` cookie); after that the URL alone decides the
  language. No locale cookie: one made `/` bounce back to `/ar`.
- **Layouts.** `app/[locale]/layout.tsx` owns `<html lang dir>`, fonts, the
  boot and theme scripts, providers and the nav. `app/layout.tsx` is a
  pass-through that only exists for `app/not-found.tsx`.
- **Copy** lives in `messages/*.json` (interface strings) and `content/*.ts`
  (projects, pricing, experience; typed, with `en` complete and `ar` partial).
  Arabic is complete (drafted Dec 23, for Mikel to review); `i18n/request.ts`
  and `localized()` in `content/site.ts` merge it over English, so a string
  added in English only still reads. Don't put `dir="auto"` on a line that may
  open with a Latin word ("SEO: ...") in Arabic: it turns left to right.
- **Theme.** `theme/theme.ts` holds every token. Colours are MUI CSS variables
  under `palette.tone`, switched by `html[data-theme]`; write `tone("ink")`,
  which is just `var(--mm-palette-tone-ink)` and works in styled(), inline
  styles and GSAP. `InitColorSchemeScript` sets the saved theme before paint
  (dark by default, saved under `mm-theme`). Type styles are `TYPE.*`;
  `DESKTOP` is the 768px media query.
  The toggle (Nav.tsx) wraps the switch in a view transition; its keyframes are
  in the CssBaseline overrides.
- **Inner pages.** `/pricing` and `/stack` are built from `components/ui/Split.tsx`
  (page title, heading in columns 1-4, content in 5-12). Reuse it for new blocks.
- **Scroll.** `components/providers/SmoothScroll.tsx` runs Lenis on fine
  pointers only (native on touch and under reduced motion), driven by GSAP's
  ticker. Use its `lockScroll`, `unlockScroll` and `scrollToTarget` rather
  than touching Lenis or `overflow` directly.
- **Intro.** `components/intro/boot.ts` is inlined in `<head>`: it adds
  `html.js` and sets `html[data-intro="skip"]` unless the page loading is the
  landing with no hash. So it plays on every full load or
  refresh of the landing, and never after a client-side navigation. `MonolineReveal`
  plays the timeline, cues the hero at 1.7s (`components/intro/signal.ts`) and
  sets the skip attribute when it ends, which also fades the nav logo in.
- **Hero.** The name is never animated: it is the LCP element and paints on
  the first frame under the curtains. The other lines are split with
  SplitText on the cue (not at mount: the intro holds for the fonts first)
  and reverted after.

- **Work.** `components/work/WorkSection.tsx` decides between the ribbon
  (WebGL and motion allowed, any width: `data-ribbon="on"`) and the plain list
  (`RibbonFallback`, everywhere else). CSS shows the pinned stage from the
  first paint when motion is allowed, so nothing jumps when JS decides. The
  ribbon pins for 350vh and its chunk (three.js, ~240KB gz) loads after the
  intro on a desktop, on the first scroll on a phone (kept out of mobile
  Lighthouse). On a narrow view `band.fit()` backs the camera off until the
  front card fits (FIT), so the spiral's sides run off screen.
  - The ribbon is a **spiral**: cards upright on a wide helix, camera close to
    its front (big cards in front, small round the back); scrolling turns it
    and lifts the next project into the front. The axis leans, cards dim with
    depth, and the camera sways with the pointer. Tune it with the constants
    in `spiral.ts` (RADIUS, PITCH, TILT, ROLL, FRONT, FIT, CLIMB): it holds the
    shape without three.js, shared by `band.ts` and the loader.
  - While it loads, `SpiralLoader` draws the same cards as hairline outlines
    from `spiral.ts` (turning with the scroll, a light passing over them) with
    the real download progress in the front card; `loading.ts` streams the atlas to
    count its bytes and hands the texture loader a blob URL. The canvas fades
    in over the outlines, so the screenshots land on them.
  - `band.ts` holds the geometry, shader and per-frame winding outside React
    (the compiler forbids mutating hook values). The band is wound **on the
    CPU**, not in a vertex shader, so R3F's hit tests match what is drawn:
    every card, front or back, is clickable. Gaps between cards are
    discarded. A card seen from behind reads the texture back to front so no
    screenshot appears reversed; Arabic's mirrored spiral needs no extra flip
    (mirroring reverses the winding, which gl_FrontFacing already sees).
  - Ribbon cards are each project's desktop and mobile shots only (the detail
    crops were removed).
  - Cards come from one texture atlas: `node scripts/make-atlas.mjs` after
    changing any card image writes `public/work/atlas.webp` and
    `content/atlas.json` (looked up by `slug:kind`, so order never matters).
  - The overlay and the project page both render `CaseStudy.tsx`. Opening a
    card pushes `/work/<slug>` with history.pushState (`projectParam.ts`): the
    landing stays mounted, a refresh gives the real page. Only pass our own
    flag to `history.pushState`: Next's patched version skips syncing its
    router if handed a state that already carries its internals. Old
    `?project=` links redirect in next.config.ts.
  - `node scripts/make-og.mjs` rebuilds the project link previews after
    changing a `desktop.webp`.
  - The index and caption over the ribbon read `projectStops()` in `spiral.ts`,
    which maps each project to its stretch of the pinned scroll. The overlay's
    Next project uses `swapProject` (replaceState), never `openProject`, or
    Close would step back through every project seen.
- **Phones.** `PHONE` (below 768) and `SHORT` (under 500px tall, a phone on its
  side) in theme.ts. Checked at 320x568, 390x844, 667x375, 844x390 and
  768x1024. Form fields stay at 16px (iOS zooms in under that), tap targets at
  44px, and full-height sections use svh. `View` in WorkSection lifts the
  ribbon so the caption never covers the front card.
- **Page transitions.** `components/nav/seamNav.ts`: `useSeamPush()` navigates
  inside a view transition held until `SeamArrival` (in the layout) sees the
  new pathname, 1.2s at most. Link to pages with `PageLink`, which uses it.
  `morph` grows the next project's thumbnail into its first image.
- **Project type.** `components/contact/projectType.ts` is a tiny store shared by
  the form and the service rows on /pricing and the landing, which preselect it
  through `useStartProject`.
- **Contact form.** `components/contact/ContactForm.tsx`, EmailJS with the
  old site's template variables. Needs `NEXT_PUBLIC_EMAILJS_SERVICE_ID`,
  `_TEMPLATE_ID` and `_PUBLIC_KEY` (Vercel, and `.env.local` to send from a dev
  machine). The SDK is imported on submit only. Has a honeypot field.
- **Snap.** `LandingSnap` adds proximity snap points (Lenis Snap) at Hero,
  Work, Services and Contact, re-measured on every ScrollTrigger refresh. Nothing inside
  the ribbon's pinned stretch.

## Rules

- **No em or en dashes** in anything a visitor reads: copy, titles, metadata,
  alt text. Use commas, colons or full stops.
- **Do not invent copy, projects, numbers or clients.** Missing content is a
  visible `[TODO: ...]` and goes in the final summary.
- **Pricing copy is Mikel's final copy** (moved from the old site): change it
  only when asked. Nothing offered may include data entry. Arabic writes prices
  in words ("900 دولار"), since "$900" gets reordered inside a right-to-left line.
- **RTL is done by the style cache.** Arabic gets an Emotion cache with
  `@mui/stylis-plugin-rtl`, which flips physical properties (left/right,
  padding-left, text-align: left). Use that on purpose, as the hero name does.
  Where something must *not* mirror (the intro's curtains), use inline
  styles, which the plugin never sees. Switching language is a full page load.
- **The accent is rare**: at most once per screen. The hero's primary button
  is the accent on the first screen, so the nav's Start a project is outlined.
- **Reduced motion** turns every animation into a 200ms opacity fade.
- Next 16: `params` is a Promise (`PageProps<"/[locale]">`,
  `LayoutProps<...>`); `next/image` uses `preload`, not `priority`.

## Status (Dec 23, 2026)

Built and verified: routing and redirects, theme and tokens, fonts, nav with
mobile sheet, smooth scroll, the intro reveal, the hero, the Work ribbon with
its list fallback and project overlay, Contact, the Pricing page (with FAQPage
JSON-LD), the Stack page, section snap, favicons, and SEO: per-page titles and
preview tags (`pageMeta` in i18n/seo.ts), one Open Graph image per locale
(drawn at build time from the TTFs in assets/fonts), sitemap, robots and the
Person JSON-LD. The preview image routes are excluded from proxy.ts so
/en/opengraph-image is never redirected.

Initial JS is ~302KB gzipped on the landing, ~280KB elsewhere. The budget is ≤ 300KB (Mikel dropped the
original 150KB: React and Next alone are ~145KB); Lighthouse ≥ 90 on the
deployed preview is the real test. Don't add a heavy dependency to the
initial bundle; lazy-load it like the ribbon.

Project screenshots are in `public/work/<slug>/` (2560x1600 WebP). Their raw
captures, the script that builds them (`screenshots-raw/build-picks.mjs`) and a
contact sheet are in `screenshots-raw/`, which is gitignored.
