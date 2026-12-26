# Portfolio rebuild: build brief

Dec 12, 2026 · @Mikel

## How to use this brief

This is the complete spec for rebuilding mikelmrad.dev from scratch as a dark, luxury-minimal site: one landing page, a page per project, a Pricing page and a Stack page. It replaces the current bento site, and portfolio.mikelmrad.dev is retired. Hand it to Claude Code as the source of truth: every decision below is locked unless marked **\[OPEN\]**.

**Where it is built:** on `main` in the existing portfolio repo, replacing the current site. Nothing is pushed until Mikel says so, so the current site stays live until then.

**Instruction for Claude Code:** read the whole brief before writing code. Build in the order of the sections. Do not invent copy, projects, numbers or clients. Where content is missing, leave a visible `[TODO: ...]` placeholder and list it in your final summary. Deliver complete files, not diffs.

**Locked decisions**

- Logo: the Monoline MM (one unbroken line, lilac dot under the middle peak).
- Intro: the Monoline split reveal, about 2.1s, on every full load of the landing (a visit or a refresh), never on other pages.
- Pages: the landing (Hero, Work ribbon, Services, Contact), a page per project (`/work/<slug>`), `/pricing` and `/stack`. Every page ends with the same Contact section.
- Nav: Work, Pricing, Stack, and a Start a project button.
- Look: near-black ground, ivory type, one lilac accent, Funnel Display for headings with Funnel Sans body and Fragment Mono labels.
- The current bento site on mikelmrad.dev is replaced. Keep its content, the Arabic toggle and the light/dark toggle.
- portfolio.mikelmrad.dev is retired: every path redirects (301) to mikelmrad.dev.

**Visual reference:** the [hero preview](https://claude.ai/artifact/JPtVUoFXCr4urCc27HEazM#artboard-Hero) and the [Monoline reveal storyboard](https://claude.ai/artifact/JPtVUoFXCr4urCc27HEazM#artboard-Crown) on the design canvas. Match them.

**Open items for Mikel before launch**

- [ ] **\[OPEN\]** Years and project count. The live site shows both 2+ years / 7+ projects and 3+ years / 10+ projects. Pick one pair.
- [x] Project screenshots: captured Dec 12 into `public/work/<slug>/` (see Assets). Uncle J has no phone screenshot yet.
- [x] Ribbon order with Cynthia Nahra added: confirmed (see Project content).
- [ ] **\[OPEN\]** GitHub and LinkedIn profile URLs, and the Uncle J store URL.
- [ ] **\[OPEN\]** CV PDF: confirm the current file is up to date.
- [ ] **\[OPEN\]** Mikel to review the Arabic. Every string is now written (Dec 23), drafted from the English in the tone of the pricing copy.

## Concept and page structure

The landing is read top to bottom in one scroll. The visitor is a potential client: within 10 seconds they should know who Mikel is, see real shipped work, and find how to hire him. The craft of the site is the proof; it should feel expensive and quiet, never busy. Pricing and Stack are pages of their own, so a lead can be sent straight to the prices.

**Site map**

| Route | Contents |
| --- | --- |
| `/` | Intro reveal, Hero, Work ribbon, Services, Contact |
| `/work/<slug>` | One project: what it is, images, how it is built, the next project, Contact |
| `/pricing` | Services and prices, what every build includes, Care plans, how I work, FAQ, Contact |
| `/stack` | Experience timeline, stack, education, Contact |
| `/ar`, `/ar/pricing`, `/ar/stack` | The same pages in Arabic, mirrored |

**Landing sequence**

1. **Intro reveal** (overlay, about 2.1s). The Monoline draws, splits into two Ms, and the gap between them opens onto the hero. Plays on every full load of the landing, never elsewhere.
2. **Hero** (100vh). Name, role, one line, status, two CTAs.
3. **Work ribbon** (pinned, scroll-driven). A twisted 3D ribbon of project screenshots. Each card opens a project overlay with the full write-up.
   Then **Services** (Dec 23): the three services, their prices and what is included, in the words of `/pricing`. A row goes to the form with that service picked.
4. **Contact** (100vh). When the last ribbon card passes, the ribbon unpins and contact rises into place.

**Nav**

- Work (`/#work`), Pricing (`/pricing`), Stack (`/stack`), then a Start a project button (`/#contact`), then EN / عربي and the light/dark toggle. The nav button is outlined in `ink` and fills with the accent on hover: on the first screen the hero's Start a project is already the accent, and two filled accent buttons would break the once-per-screen rule. In the mobile menu sheet it is the accent fill.
- From `/pricing` or `/stack`, Work and Start a project go to the landing and scroll to their anchor.
- The ribbon pins for a long scroll, so the Start a project button is how a convinced visitor reaches Contact without scrolling through the rest of it.

**Every page ends with Contact.** The same Contact section closes `/pricing` and `/stack`, so the last thing on each page is how to act on it.

**Scroll rules**

- Smooth scroll with Lenis, driven through GSAP ScrollTrigger, on every page.
- Landing: snap between section starts only: Hero, Work start, Services, Contact.
- The Work ribbon is a free-scroll zone. No snapping inside it, because continuous scroll drives the ribbon twist. It snaps only on entry and exit.
- `/pricing` and `/stack` scroll freely, with no snap.
- Snap must never trap the user: if a section is taller than the viewport, snap to its top and let it scroll freely.
- Anchor links (`#work`, `#contact`) scroll to the section and update the URL hash.

## Tech stack and architecture

Next.js App Router with TypeScript, MUI for layout and theming, GSAP for all motion, and React Three Fiber only for the ribbon, loaded after the intro finishes.

| Concern | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js 16, App Router, TypeScript strict | Pages prerendered on Vercel. Not `output: 'export'`, which drops redirects |
| Styling | MUI 9 + Emotion, `styled()` only | One theme file holds every token |
| RTL | `stylis-plugin-rtl` Emotion cache | Direction-aware theme, same pattern as Sylys and Brand Atelier |
| i18n | `next-intl` with `localePrefix: 'as-needed'` | English unprefixed (`/`, `/pricing`, `/stack`), Arabic under `/ar`, so links already shared keep working. EN complete at launch, AR keys stubbed except copy already in `lib/content-ar.ts` |
| Motion | GSAP 3 + ScrollTrigger + DrawSVG | Every timeline in a `useGSAP` hook, cleaned up on unmount |
| Smooth scroll | Lenis, synced to ScrollTrigger | Fine pointers only; native scroll on touch |
| 3D | React Three Fiber + drei | Ribbon only, `next/dynamic` with `ssr: false` |
| Fonts | `next/font/google`: Funnel Display, Funnel Sans, Fragment Mono, IBM Plex Sans Arabic | `display: swap`, subset latin + arabic where available |
| Lint | ESLint flat config, no semicolons | Match Mikel's existing setup |
| Hosting | Vercel | mikelmrad.dev. portfolio.mikelmrad.dev stays attached only to redirect (301) every path to mikelmrad.dev |
| Redirects | `next.config.ts` | `/work` to `/#work`, `/about` to `/stack`, `/contact` to `/#contact`. Remove the old `/stack` to `/about` redirect |

**Folder layout**

```text
app/
  [locale]/
    layout.tsx        theme, fonts, Lenis provider, nav
    page.tsx          landing: intro overlay, hero, work, contact
    pricing/page.tsx  pricing, then contact
    stack/page.tsx    experience and stack, then contact
  sitemap.ts
  robots.ts
components/
  intro/MonolineReveal.tsx
  logo/Monoline.tsx
  hero/Hero.tsx
  work/WorkSection.tsx
  work/Ribbon.tsx         R3F, dynamic import
  work/RibbonFallback.tsx DOM list for mobile, no-WebGL, reduced motion
  work/ProjectOverlay.tsx
  pricing/PricingSection.tsx
  experience/ExperienceSection.tsx
  contact/ContactSection.tsx   shared by every page
  nav/Nav.tsx
content/
  projects.ts         typed project data (see Project content)
  experience.ts
  stack.ts
  pricing.ts          services, plans, how I work, FAQ
messages/
  en.json
  ar.json
theme/
  theme.ts
public/
  work/<project-slug>/desktop.webp, mobile.webp, overlay-1..4.webp
  cv/mikel-mrad-cv.pdf
```

All copy lives in `messages/*.json` or `content/*.ts`, never hard-coded in components.

## Visual system

Near-black ground, ivory type, hairline rules, and one lilac accent used at most once per screen. Restraint is the luxury: lots of empty space, few elements, nothing decorative.

**Colour tokens (dark, default)**

| Token | Hex | Use |
| --- | --- | --- |
| `bg` | #0B0B0B | Page ground |
| `surface` | #131313 | Cards, overlay panels |
| `line` | #272727 | Hairline rules, borders |
| `ink` | #ECE7DF | Primary text, logo line |
| `inkMuted` | #B9B3AA | Body copy |
| `inkSubtle` | #8F8A82 | Labels, meta, captions |
| `accent` | #B79CFF | Lilac: logo dot, seam, status dot, primary button fill, active nav, focus ring |

**Light theme:** `bg` #ECE7DF, `surface` #E3DDD3, `line` #CFC8BC, `ink` #0B0B0B, `inkMuted` #3A3733, `inkSubtle` #645F57, `accent` #5B3FC4 (deeper violet for contrast on ivory). Every text pair must pass WCAG AA. (`inkSubtle` was #6B665E, which is 4.22:1 on `surface`, under AA; #645F57 is 4.69:1 there and 5.14:1 on `bg`.)

**Typography**

| Role | Font | Size (desktop / mobile) | Notes |
| --- | --- | --- | --- |
| Display | Funnel Display 400, sentence case, tracking -0.045em | 168 / 64 px, line-height 0.88 | Hero name only, second line indented 0.9em |
| H2 | Funnel Display 400, tracking -0.03em | 56 / 36 px | Section titles, project titles |
| Lead | Funnel Display 300 | 30 / 22 px, line-height 1.2 | Hero line, overlay intros |
| Body | Funnel Sans 400 | 16 / 15 px, line-height 1.6 | Max 64ch per line |
| Page title | Funnel Display 400, tracking -0.045em | 120 / 56 px | The h1 of /pricing and /stack |
| Label | Fragment Mono 400, uppercase, tracking 0.1em | 12 px | Nav, section labels, meta, tags, buttons |
| Arabic | IBM Plex Sans Arabic 300 / 500 | Match Funnel Sans sizes | The name stays Latin |

No italics anywhere. Funnel has no italic, so a faked slant would look cheap. For emphasis use the accent colour (for example "build" in the Contact headline) or a weight change.

**Layout**

- 12-column grid, 80px outer margin desktop, 24px mobile, 24px gutter.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Borders are 1px `line`. No shadows, no gradients, no rounded corners except the status dot and the logo dot.

**Motion principles**

- Default ease `expo.inOut` for reveals, `power2.out` for hovers. Hovers 200 to 300ms.
- **Buttons** (Dec 18): the main buttons (the hero's and the nav's Start a project, the menu sheet's, Send, Visit the site) use the **seam split** (`components/ui/seam.tsx`): on hover a hairline seam grows up the middle, the two halves part like the intro's curtains (`expo.inOut`, about 560ms), and the inverse button underneath shows, its label rising from the seam. Filled accent buttons open onto ink; outlined ones open onto the accent, with a lilac seam. Keyboard focus and a tap play it too. Mono text links (Work, Pricing, Stack, View work, WhatsApp, GitHub, LinkedIn, CV) **decode** on mouse hover (`components/ui/Decode.tsx`): the letters scramble and settle left to right in about 420ms. Arabic keeps the plain colour hover for text links, since its letters join. These are the only hovers longer than 300ms. Under reduced motion the halves fade and nothing scrambles.
- Text enters by line with a short mask slide up (y 100% to 0, 0.8s, stagger 0.06s).
- The theme toggle opens the new theme from the middle of the screen, like the curtains (View Transitions; a plain switch where unsupported).
- Nothing loops. Nothing moves without scroll or user input after the intro.
- `prefers-reduced-motion: reduce` turns every animation into a 200ms opacity fade.

## Logo: the Monoline

MM drawn as one unbroken line with three points like a crown, and a lilac dot under the middle peak. It is two Ms sharing their middle stroke, which is what makes the split reveal work.

**Master SVG** (viewBox 120 by 72, uniform stroke, round joins and caps)

```svg
<svg viewBox="0 0 120 72" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mikel Mrad">
  <polyline points="2,70 2,2 31,52 60,2 89,52 118,2 118,70"
    fill="none" stroke="#ECE7DF" stroke-width="1.4"
    stroke-linejoin="round" stroke-linecap="round" />
  <circle cx="60" cy="64" r="2.2" fill="#B79CFF" />
</svg>
```

**Split halves** (used only by the intro reveal). Each half adds its own vertical leg at x = 60, so each becomes a standalone M.

```svg
<!-- left M -->
<polyline points="2,70 2,2 31,52 60,2 60,70" />
<!-- right M -->
<polyline points="60,70 60,2 89,52 118,2 118,70" />
<!-- seam: the dot stretched into a line -->
<line x1="60" y1="8" x2="60" y2="70" stroke="#B79CFF" />
```

**Stroke weight by size.** The stroke scales with the viewBox, so set it per use:

| Use | Rendered width | stroke-width |
| --- | --- | --- |
| Intro, centered | 240 px | 1.4 |
| Nav | 28 px | 5 |
| Favicon, 32 px and 16 px | 32 / 16 px | 9 / 12, dot r 7 |
| OG image | 480 px | 1.4 |

**Component:** `components/logo/Monoline.tsx` takes `size`, `strokeWidth`, `color` (default `ink`), `dotColor` (default `accent`) and `title`. Export the favicon set (ico, 16, 32, 180 apple-touch, 512) from the same geometry. Never redraw, stretch, outline or recolour the line; the dot is the only colour.

## Intro reveal

The logo opens the site: the Monoline draws, its dot stretches into a seam, the crown splits into two Ms, and the Ms slide apart like curtains to show the hero. Total about 2.1s, once per session, tied to real loading.

| Beat | Time | What happens | Ease |
| --- | --- | --- | --- |
| 1. Line draws | 0.0 to 0.6s | DrawSVG on the full polyline, left to right. Dot scales 0 to 1 at 0.5s. | `power2.inOut` |
| 2. Dot becomes seam | 0.6 to 0.8s | Dot stretches up into a 1px lilac line from y 70 to y 8 (scaleY from bottom). | `power3.out` |
| Hold | 0.8 to 1.1s | The whole crown holds still for 0.3s (Dec 12). If the fonts are not in by then, wait for them too, capped at 1.2s, then continue regardless. | none |
| 3. Split, legs drop | 1.1 to 1.4s | Swap the full line for the two halves (visually identical). Halves move apart 10px each. Each half's new leg at x 60 draws top to bottom. | `power3.inOut` |
| 4. Ms part | 1.4 to 2.1s | Two full-height black panels slide out left and right. Each half M rides the inner edge of its panel. Inner edges carry a 1px lilac line. The hero is visible in the widening gap. | `expo.inOut` |
| 5. Hero landed | 2.1s | Overlay removed from the DOM. Nav logo fades in (0.3s). Scroll unlocks. Hero text has already started entering at 1.7s. | `power2.out` |

**Build rules**

- The overlay is a fixed full-screen layer above everything, made of two panels, each `50vw` wide, background `bg`. The left M sits on the right edge of the left panel, the right M on the left edge of the right panel, so x = 60 of the logo lines up with the center of the screen.
- The hero renders underneath from the first paint. The overlay never delays rendering; it only covers it.
- Lock scroll during the intro (`lenis.stop()` plus `overflow: hidden` on html), unlock at beat 5.
- **Once per session:** an inline script in `<head>` checks `sessionStorage['mm-intro']` before paint and sets `html[data-intro="skip"]`. CSS hides the overlay for that attribute, so repeat visits never flash it. Set the key when the intro starts.
- **Landing only:** the landing renders the overlay, and only when it is the first page loaded in the session. `/pricing` and `/stack` never show it, so a lead opening a pricing link lands straight on the prices, and navigating from them to the landing never shows it either. Set the session key on any first page load, not only when the intro plays.
- **Reduced motion:** show the static logo centered, then fade the overlay out over 200ms. No draw, no split.
- **No JavaScript:** the overlay is hidden by default in CSS and only shown when JS adds `html.js`.
- Clicking or pressing any key during the intro jumps the timeline to the end (`tl.progress(1)`).

**Timeline skeleton** (`components/intro/MonolineReveal.tsx`)

```tsx
'use client'
import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

gsap.registerPlugin(useGSAP, DrawSVGPlugin)

export default function MonolineReveal({ ready, onDone }: { ready: Promise<void>, onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      gsap.to(root.current, { autoAlpha: 0, duration: 0.2, delay: 0.4, onComplete: onDone })
      return
    }

    const tl = gsap.timeline({ onComplete: onDone })
    tl.from('.mm-full', { drawSVG: 0, duration: 0.6, ease: 'power2.inOut' })
      .from('.mm-dot', { scale: 0, transformOrigin: '50% 50%', duration: 0.2 }, 0.5)
      .to('.mm-dot', { autoAlpha: 0, duration: 0.05 }, 0.6)
      .from('.mm-seam', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.2, ease: 'power3.out' }, 0.6)
      .addPause(0.8, () => {
        Promise.race([ready, new Promise((r) => setTimeout(r, 1200))]).then(() => tl.play())
      })
      .set('.mm-full', { autoAlpha: 0 }, 0.8)
      .set('.mm-half', { autoAlpha: 1 }, 0.8)
      .to('.mm-half-left', { x: -10, duration: 0.3, ease: 'power3.inOut' }, 0.8)
      .to('.mm-half-right', { x: 10, duration: 0.3, ease: 'power3.inOut' }, 0.8)
      .from('.mm-leg', { drawSVG: 0, duration: 0.3, ease: 'power3.inOut' }, 0.8)
      .to('.mm-panel-left', { xPercent: -100, duration: 0.7, ease: 'expo.inOut' }, 1.1)
      .to('.mm-panel-right', { xPercent: 100, duration: 0.7, ease: 'expo.inOut' }, 1.1)
      .to('.mm-seam', { autoAlpha: 0, duration: 0.15 }, 1.1)

    const skip = () => tl.progress(1)
    window.addEventListener('pointerdown', skip, { once: true })
    window.addEventListener('keydown', skip, { once: true })
  }, { scope: root })

  return <div ref={root} className="mm-intro" aria-hidden="true">{/* two panels, halves, seam, full line, dot */}</div>
}
```

The `ready` promise resolves on `document.fonts.ready` plus the hero's first paint. Call `onDone` to unmount the overlay, start Lenis and fade in the nav logo.

## Hero

Full viewport, mostly empty: the name large in Funnel Display, one line of positioning, the status, and two actions. Nothing else competes with it.

**Layout (desktop)**

- Nav bar on top, 80px margins: Monoline logo (28px) left; links right: Work, Pricing, Stack, the Start a project button, then the EN / عربي toggle and the light/dark toggle, all as 11px labels. The nav is the same on every page.
- Name bottom-left, two lines, 168px: "Mikel" on line one, "Mrad" on line two, indented 0.9em.
- To the right of the name, aligned to its baseline, a 4-column block: role, line, status, CTAs.
- Bottom edge: a hairline rule across the page with "Scroll" (label) at the right end.

**Layout (mobile):** nav collapses to logo plus a "Menu" label opening a full-screen sheet. Name stacks on top, the block sits below it, CTAs full-width.

**Copy**

| Element | Text |
| --- | --- |
| Label | FRONT-END & MOBILE LEAD · FREELANCE DEVELOPER · BEIRUT · WORKING WORLDWIDE |
| Name | Mikel / Mrad (two lines, second indented) |
| Line | Commerce, interfaces, and the details in between. |
| Support | I build fast, careful storefronts and web apps in Next.js, React Native and Shopify, from first sketch to launch. |
| Status | ● Open to freelance (dot in accent) |
| Primary CTA | Start a project (scrolls to Contact). Accent fill, `bg` text. |
| Secondary CTA | View work (scrolls to Work). Text with a 1px `ink` underline. |

**Motion:** the name is static from the first paint: it is the page's largest element, so animating it in would make the intro count against LCP (see Performance budget). The other lines mask in from 1.7s (stagger 0.06s). Under a mouse the letters near the pointer gain weight (Funnel Display is variable, 400 to 760) and settle back when it leaves. Scrolling out, the name drifts up 10% slower than the page (light parallax, desktop only).

## Work ribbon

The ribbon is the index and the showpiece; the project overlay is where the work is actually read. A long twisted band of project screenshots sweeps through 3D space as the visitor scrolls, and each card opens a full write-up.

**Geometry (React Three Fiber)**

- **A spiral climbing a leaning axis** (changed from the S-curve band, Dec 12): the cards stand upright on a wide helix (radius 4.5, a card's height plus 1.7 of climb per turn), looked down on (18°) so the turns open into ellipses, its axis leaning 9° so it sweeps diagonally.
- **Deep perspective:** the camera sits 3.6 in front of the focused card (fov 50): the front card fills about half the width and the ones round the back are about a quarter its size, dimmed with depth. The camera drifts a little with the pointer, so the spiral moves against the page.
- The counter sits on a small `bg` plate with a hairline, since cards sweep under that corner.
- Cards are tiles of one texture atlas laid along the band, 16:10 each, 0.08 apart within a project and 0.32 between projects. The space between cards is empty: they read as separate panels.
- Every card shows its screenshot the right way round from either side (seen from behind, it is read back to front), and every card is clickable.
- The band is wound on the CPU each frame, not in a vertex shader, so hover and click hit exactly what is drawn. Arabic is the exact mirror image of the spiral, lean included.

**Scroll behaviour**

- The section pins for about 350vh of scroll. Scroll progress (0 to 1) turns the spiral and climbs it: the next project rises from below into the front.
- No snapping inside. Snap only on entering and leaving.
- When progress reaches 1, the section unpins and Contact scrolls in.
- A label at the top-left counts the current project, for example `03 / 07`, updated from progress.
- **Caption** (Dec 23): a plate at the bottom end names the project in front (title, category, year) with a View project button, so nobody has to guess the cards open.
- **Index** (Dec 23): a bar along the bottom lists all seven projects. Each one's line fills with its stretch of the scroll, and a click glides to it. Below 1200px it shows numbers only.

**Phones** (Dec 12: the ribbon runs on phones too, replacing the list there)

- The same spiral and the same 350vh pin. The camera backs off until the front card fills about 86% of the width, so only the middle of the spiral is on screen and its sides run off the edges.
- The 3D chunk is fetched on the visitor's first scroll, not after the intro, so it stays out of the phone's load metrics.
- Tap a card to open the overlay. Scrolling over the canvas scrolls the page.

**Cards**

- 2 shots per project (desktop, mobile), grouped together, 13 cards in total: Uncle J has no phone shot yet, so it shows its desktop shot only. Never put a placeholder image in the ribbon. Order follows Project content. (The close-crop detail shots were removed on Dec 12.)
- Default state: greyscale at 70% brightness. The card closest to the screen center goes full colour (0.4s crossfade in the shader).
- Hover on a card (raycast): cursor becomes a 64px ivory circle with the label "View".
- Click opens the project overlay for that card's project.

**Project overlay**

- A full-screen `surface` panel slides up (0.6s, `expo.inOut`); the ribbon pauses; Lenis stops.
- Content: label (category and year), Funnel Display title, role line, the write-up paragraphs, tags, live link, then the project's images (the first full width, then in pairs), then the next project and a Start a project button. Moving to the next project replaces the URL, so Close and back always leave the overlay.
- Close: "Close" label top right, Esc, or browser back (the overlay pushes `/work/<slug>`, the address of the project's own page, so a shared link or a refresh opens that page; old `?project=<slug>` links redirect to it).
- Focus is trapped inside while open and returns to the card trigger on close.

**Fallbacks** (`RibbonFallback.tsx`, plain DOM, same data)

- Used when WebGL is unavailable and on `prefers-reduced-motion`. (Phones get the ribbon too since Dec 12: see Phones below.)
- A vertical list: one row per project with a 16:10 image, title, category, year. Rows open the same overlay.
- The fallback list is also rendered (visually hidden) next to the canvas, so screen readers and keyboard users always have the real links.

## Project content

Seven projects, in this ribbon order: websites first, then stores, with Uncle J last because it has no live link or phone shot. Copy is Mikel's own from the current site; use it as written. Store it in `content/projects.ts` with the fields shown.

| # | Slug | Title | Category | Year | Live link |
| --- | --- | --- | --- | --- | --- |
| 01 | `sylys-group` | Sylys Group | Architecture & real estate / Bilingual EN · AR | 2026 | [sylysgroup.com](https://sylysgroup.com) |
| 02 | `bayt-baytouti` | Bayt Baytouti | Short-stay rental / 3D floor plan | 2026 | [baytbaytouti.vercel.app](https://baytbaytouti.vercel.app) |
| 03 | `brand-atelier` | Brand Atelier | Agency site / Bilingual EN · AR | 2026 | [brandatelierdigital.com](https://brandatelierdigital.com) |
| 04 | `cynthia-nahra` | Cynthia Nahra | Architecture portfolio | 2026 | [cynthianahra.com](https://www.cynthianahra.com) |
| 05 | `vinylized` | Vinylized | E-commerce / Order-to-WhatsApp | 2026 | [vinylizedlb.com](https://vinylizedlb.com) |
| 06 | `the-outlets` | The Outlets | E-commerce / Shopify | Since 2022 | [theoutletslb.com](https://theoutletslb.com) |
| 07 | `uncle-j-nutrition` | Uncle J Nutrition | E-commerce / Shopify | Jan 2026 | \[TODO: store URL\] |

### 01 Sylys Group

**Role:** Design & development. **Tags:** Next.js 16, MUI 9, Emotion, Lenis, Vitest, Cloudflare.

- Bilingual English / Arabic site for an architecture and real estate developer, rebuilt from an approved static mockup: 39 routes exported as 78 static pages on Cloudflare Workers, with RTL through a stylis-plugin-rtl Emotion cache.
- A homes-for-sale store with eight filters held in the query string and unit-tested with Vitest, plus apartment pages with a lightbox and a WhatsApp enquiry prefilled per unit.
- Lenis smooth scroll on fine pointers only, a custom blend-mode cursor, and a Playwright script that compares every route against the mockup at three widths.
- SEO: per-page titles and descriptions in both languages with hreflang alternates, and a Google Business Profile set up for local search and Maps.

### 02 Bayt Baytouti

**Role:** Design & development. **Tags:** Next.js 15, Tailwind 4, Three.js, React Three Fiber, GSAP, Lenis.

- Static marketing site and guest manual for a rental apartment: Next.js 15 App Router exported to plain files on Vercel, every string and room read from JSON the owner edits, and missing photos falling back to placeholder tiles.
- An SVG floor plan generated from room data that lazy-loads a react-three-fiber 3D view on first hover, focus or tap, with extruded walls, furniture and a camera that flies into the clicked room.
- A GSAP ScrollTrigger arrival up a drawn facade, Lenis smooth scroll, a validated booking form that hands off to WhatsApp, and a searchable, filterable guest manual kept out of search with noindex.
- SEO: hreflang across English, Arabic and French routes, Open Graph, a static sitemap and robots, and schema.org VacationRental plus FAQPage JSON-LD generated from the same data.

### 03 Brand Atelier

**Role:** Custom web platform. **Tags:** Next.js 16, MUI 9, Emotion, next-intl, EmailJS.

- Bilingual English / Arabic marketing site on the Next.js 16 App Router with true RTL that physically flips CSS via a stylis-plugin-rtl Emotion cache and a direction-aware theme.
- GDPR-style consent-gated analytics across GA4, Meta Pixel and LinkedIn Insight Tag, plus SEO routes for sitemap, robots and metadata.
- An EmailJS contact form and a strict styled()-only component architecture throughout.

### 04 Cynthia Nahra

**Role:** Design & development. **Tags:** Next.js 16, MUI 9, Framer Motion, Lenis, EmailJS.

- A portfolio that puts an architect's work in front of studios.
- A site for a junior architect in Beirut. Each project opens into its renders, drawings and concept, laid out so the work leads and the site stays out of the way. Smooth scrolling, a contact form that lands in her inbox, and a layout that holds up on a phone.

### 05 Vinylized

**Role:** Solo developer. **Tags:** Next.js 16, MUI 9, Supabase, Cloudflare, Lenis.

- Custom storefront where checkout hands off to WhatsApp: the order is composed client-side and delivered as a structured message, removing payment-gateway friction for a local market.
- Supabase backs the catalogue and order records; Cloudflare fronts delivery and caching.

### 06 The Outlets

**Role:** Co-founder & developer. **Tags:** Shopify, Liquid.

- Co-founded the business and built its custom Shopify Liquid storefront with bespoke sections and responsive product pages.
- Own product, operations and day-to-day decision-making, running the store end-to-end from catalogue and merchandising through to checkout.

### 07 Uncle J Nutrition

**Role:** Freelance. **Tags:** Shopify, Liquid.

- Conversion-focused Shopify storefront with Liquid theming, custom sections and mobile-first responsive design.
- Delivered end-to-end as a freelance engagement: custom product and collection templates, theme performance tuning, and full store configuration.

Until there is a store URL, show no live link, and nothing on the site may say the store closed.

### Assets needed per project

In `public/work/<slug>/`, captured Dec 12 from the live sites. WebP, sRGB, real screenshots only. Raw captures, the script that builds these files (`screenshots-raw/build-picks.mjs`) and a contact sheet (`screenshots-raw/picks.html`) are in `screenshots-raw/`, which is gitignored.

| File | Size | Content |
| --- | --- | --- |
| `desktop.webp` | 2560 × 1600 | Hero or most striking page at 1440 wide, 2x |
| `mobile.webp` | 2560 × 1600 | Three phone screens side by side on `surface` |
| `overlay-*.webp` | 2560 × 1600 | Extra images for the overlay stack, up to 4 |

Uncle J has no live site: its files come from the current site's 2160 × 1350 screenshots, slightly upscaled, and its `mobile.webp` is a `[TODO]` placeholder.

## Pricing page (`/pricing`)

Prices up front, so a lead sent this link can decide before the call. Same visual language as the rest of the site: hairline rules, no shadows, the accent at most once per screen. The page scrolls freely and ends with the Contact section.

**Content.** All of it is Mikel's final copy from the current site, in `lib/content.ts` (English) and `lib/content-ar.ts` (Arabic). Use it as written; move it into `content/pricing.ts` and `messages/*.json`.

| Block | Source | Contents |
| --- | --- | --- |
| Services and prices | `SERVICES.items` | Online stores, starting at $600. Websites, starting at $900. Apps, quoted after a call. Each with its line, its price and the note under it |
| What every build includes | `included()`, `SERVICES.fixesNote` | Onboarding, free bug fixes (1 year for stores and websites, 3 months for apps), everything set up in the client's name. Then the note on what bug fixes cover |
| Care plans | the `care` entry's `plans` | Care, $200 a year. Care+, $450 a year. Each with its list |
| How I work | `PROCESS` | Free call, fixed quote in 48 hours, weekly previews, launch and support. It answers how buying works |
| FAQ | `FAQ` | The six questions as an accordion, one open at a time, `aria-expanded` |
| Contact | shared | The same Contact section as the landing |

**Layout (desktop, Dec 23):** every block of `/pricing` and `/stack` sits on one grid (`components/ui/Split.tsx`): heading in columns 1 to 4, content in 5 to 12. Each service row ends in a Start a project link that opens the contact form with that project type picked. In order: a page title and a one-line intro, then the three services as rows on a hairline grid (title, line, price in Funnel Display, note as a label), then the inclusions as one labelled list, then Care and Care+ side by side, then how I work as four numbered steps, then the FAQ. Mobile stacks everything in one column.

**Rules**

- Nothing offered may include data entry (adding a client's products or content).
- FAQPage JSON-LD on this page, built from the FAQ.

## Stack page (`/stack`)

Experience first, then stack, then education, all on the same grid as `/pricing` (Dec 23), then the Contact section. It scrolls freely. The lead role is the strongest credibility signal on the page, so it opens expanded.

**Experience: York Press**

Intro line: *Beirut, Lebanon · 2024 to present. Multi-tenant exam-registration platform. 5 country tenants, one codebase.*

| Dates | Role | Type | Summary | Tags |
| --- | --- | --- | --- | --- |
| Feb 2026 to present | Front-End Engineer & Mobile Lead | Full-time | Became Front-End Lead after driving core platform initiatives: the school registration flow, education categories, and the dashboard builder. Took on Mobile Lead, leading a 3-engineer team building the iOS & Android app in React Native / Expo, and shipped OTP verification for mobile signup and password reset full-stack, from the Node.js auth microservice to the app screens. | React Native, Expo, Node.js, Zustand, TypeScript |
| May 2025 to Feb 2026 | Front-End Developer | Full-time | Owned frontend feature delivery across the platform. Architected a multi-gateway payment system using the Strategy Pattern to route PayPal and Paymob by country, and built an end-to-end UTM tracking pipeline attributing Meta and Google ad spend across domain redirects. | Next.js, Apollo, GraphQL, MUI |
| Nov 2024 to May 2025 | Front-End Developer | Part-time | Delivered frontend features for the exam registration platform. Built reusable React components, refined group-aware exam selection logic, and contributed to dashboard and core user-flow improvements. Earned a transition to full-time. | React, TypeScript, MUI |
| Jul 2024 to Oct 2024 | Web Development Intern | Internship | First role on the engineering team. Contributed production frontend features in React and Next.js, built and styled UI components, and resolved bugs across the registration experience. | React, Next.js |

**Behaviour:** rows on hairlines, dates left and role right, with an accent dot on the current role. The newest role is open; older roles show dates and title only and expand on click (accordion, one open at a time, `aria-expanded`).

**Stack**

| Group | Items |
| --- | --- |
| Languages | TypeScript, JavaScript, Java, C++, HTML, CSS |
| Frameworks & libraries | Next.js, React, React Native, Node.js, Express, Redux, GraphQL, Apollo Client, MUI, Emotion, Tailwind, Shopify Liquid |
| AI | Claude Code, Claude subagents & skills, MCP, ChatGPT, fal.ai API |
| Motion & 3D | GSAP, Three.js, React Three Fiber, Lenis, Framer Motion |
| Tools & platforms | Git, Docker, Figma, Postman, Shopify, Vercel, Cloudflare, EmailJS, Zustand, next-intl, Meta Pixel, GA4, Photoshop |
| Testing | Vitest, Playwright |
| Databases | MongoDB, Firebase, Supabase |

Render each group as a label plus its items, spaced apart, no logos or skill bars.

**Education** (one line under the stack): Holy Spirit University of Kaslik (USEK), BSc Computer Science, 2021 to 2024.

## Contact

Every page ends on one big, calm invitation, a contact form, and direct ways to reach Mikel: the same section closes the landing, `/pricing` and `/stack`. The form (added Dec 12) sends through EmailJS with the old site's service, template and variables (`name`, `email`, `message`, `title`), keys in `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `_TEMPLATE_ID` and `_PUBLIC_KEY`; the SDK loads only on submit.

**Layout** (Dec 23): on a desktop everything fits one screen: the Monoline (120px), the display-size line and the contact links on one side, the form on the other, then a footer rule. On a phone: line, form, links. The form starts with an optional project type (online store, website, app, something else), sent as the first line of `message` so the EmailJS template needs no change.

| Element | Text | Action |
| --- | --- | --- |
| Label | CONTACT |  |
| Headline | Have something to *build*? |  |
| Support | Freelance projects, storefronts and web apps. Replies within a day. |  |
| Email (primary, large) | mikelmrad.work@gmail.com | `mailto:`, plus a "Copy" label that copies to clipboard and shows "Copied" for 1.5s |
| WhatsApp | +961 70 036 858 | `https://wa.me/96170036858` |
| GitHub | GitHub | \[TODO: profile URL\] |
| LinkedIn | LinkedIn | \[TODO: profile URL\] |
| CV | CV (PDF) | `/cv/mikel-mrad-cv.pdf`, opens in a new tab |
| Footer left | © 2026 Mikel Mrad |  |
| Footer right | Beirut, Lebanon · local time (live, Asia/Beirut) |  |

**Motion:** on the landing, as the ribbon unpins, the headline masks in line by line and the logo draws itself once (DrawSVG, 0.8s). On `/pricing` and `/stack` the same reveal runs when the section scrolls into view. Links underline from left on hover (1px, accent).

## Quality bar and acceptance

The build is done when every box below is ticked on the deployed preview URL, desktop and mobile.

**Copy rules**

- No em dashes anywhere, in copy, alt text or metadata. Use commas, colons or full stops.
- Plain, natural punctuation. No marketing filler, no invented stats, clients or testimonials.
- Use the copy in this brief as written. Anything missing becomes a visible `[TODO: ...]`.

**Accessibility**

- Every text pair passes WCAG AA in both themes.
- Full keyboard path: nav, CTAs, every project (through the hidden fallback list), overlay, accordion, contact links. Visible focus ring in `accent`.
- Reduced motion honoured everywhere (see Visual system).
- Correct landmarks and one `h1` (the name). `lang` and `dir` switch with the locale.

**Performance budget**

- Lighthouse mobile: Performance ≥ 90, Accessibility 100, Best Practices 100, SEO 100.
- LCP < 2.0s on 4G. The intro overlay must not count against LCP: the hero name renders on first paint underneath it.
- Initial JS ≤ 300 KB gzipped (measured at 306 KB on Dec 12, 2026). The R3F chunk (~240 KB) loads after the intro completes and is not counted. The original 150 KB budget was dropped: React and Next.js alone are ~145 KB, so it could not be met with this stack. The Lighthouse score on the deployed preview is the real test.
- Images: WebP or AVIF through `next/image`, sized per breakpoint, lazy below the fold.

**SEO**

- Title: "Freelance Web & Shopify Developer in Beirut, Lebanon | Mikel Mrad", written for the searches clients use (freelance, web, Shopify, Beirut, Lebanon). The description names the services and both languages. `/pricing` is titled "Website & Shopify Store Prices in Lebanon | Mikel Mrad"; `/stack` gets its own title and description. `/ar` and `/ar/pricing` have Arabic titles and descriptions of their own.
- Open Graph image: the Monoline on `bg` with the name in Funnel Display, 1200 × 630.
- `Person` JSON-LD (name, jobTitle "Freelance Web & Mobile Developer", address Beirut LB, areaServed, knowsAbout, email, sameAs GitHub and LinkedIn). `FAQPage` JSON-LD on `/pricing`.
- `sitemap.ts` lists `/`, `/pricing`, `/stack` and their `/ar` versions. `robots.ts`, hreflang alternates for English (unprefixed) and `/ar`, canonical URLs, shareable `/work/<slug>` overlay URLs.
- Redirects: the old `/work`, `/about` and `/contact` URLs (see Tech stack), and every portfolio.mikelmrad.dev path to mikelmrad.dev, all 301.

**Acceptance checklist**

- [ ] Intro plays once per session, about 2.1s, on the landing only, and never flashes on repeat visits or on `/pricing` and `/stack`.
- [ ] Intro can be skipped with a click or key, and degrades to a fade under reduced motion.
- [ ] Snap works between Hero, Work, Services and Contact on the landing and never inside the ribbon. `/pricing` and `/stack` scroll freely.
- [ ] Every page ends with the Contact section, and the nav's Start a project reaches it from any page.
- [ ] The old URLs and every portfolio.mikelmrad.dev path redirect with a 301.
- [ ] Ribbon runs at 60fps on a mid-range laptop. The fallback list shows on mobile and without WebGL.
- [ ] Every project opens its overlay; the overlay URL is shareable and closes with Esc and back.
- [ ] English and `/ar` routes render for all three pages, AR fully mirrored (RTL).
- [ ] Light and dark themes both pass contrast.
- [ ] Lighthouse targets met on the deployed preview.
- [ ] Final summary lists every `[TODO]` left in the build.

## Second pass (Dec 23)

- **Project pages.** `/work/<slug>` and the overlay share one component (`components/work/CaseStudy.tsx`): a client-language intro first, then the images, then Mikel's own notes as written under "How it's built".
- **Hero line** is now "I build online stores, websites and apps, from first sketch to launch." The old line, "Commerce, interfaces, and the details in between.", opens the support text.
- **Page changes open from the seam**, like the intro, through view transitions. The next project's thumbnail grows into its first image. Browsers without them, and reduced motion, just navigate.
- **The hero name parts** left and right as it scrolls away, on desktop.
- **Send on WhatsApp** sits beside Send and carries over whatever is typed in the form.
- **Link previews** for projects are their desktop shots (`scripts/make-og.mjs`). The Arabic site preview stays in English: the image renderer cannot shape Arabic.
- **Phones:** the ribbon's front card sits clear of its caption at every size, landscape included; project images run edge to edge; fields are 16px and tap targets 44px.
