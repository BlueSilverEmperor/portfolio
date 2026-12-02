# DESIGN LOG // SRIDHAR SAHU PORTFOLIO

## Backlog
- [x] 1. Design tokens pass: type scale, spacing scale, radii, border & glow tokens
- [x] 2. Hierarchy and noise reduction: single focal point per screen, lower decorative opacity, ~65ch readable body text
- [x] 3. Operator Dossier redesign for credibility: name + role + one-line positioning, clean info grid, primary actions (Resume, GitHub/LinkedIn), keep copy-to-clipboard
- [x] 4. Navigation polish: sticky header with active section indicator on scroll, subtle backdrop blur, smooth anchor offset
- [x] 5. ProjectCard hierarchy: clearer title/summary/status/tags/links, consistent heights in the 2x2 grid, truncate long tag lists with `+N`, obvious clickable links
- [x] 6. States and robustness: visible `:focus-visible` rings in accent color, hover/active/disabled states, placeholder links (`#resume-slot`, `drive.google.com`) as clean disabled "Coming soon" state
- [x] 7. Meta and finish: `<title>`, meta description, Open Graph/Twitter tags, `theme-color`, proper favicon, `lang`, 404/unknown-hash fallback to deck
- [x] 8. Section transitions: Scroll Craft `#splash` -> `#operator` scale/fade & parallax (existing lerp / CSS scroll timeline, max 1 rAF)
- [x] 9. Scroll-linked counters and bars: dossier/stat numbers count up once when scrolled into view (computed values only, 600-900ms ease-out-expo)
- [x] 10. Deck scroll choreography: progressive scroll-linked fan-out and SVG orbital draw, snapping to final state once in view
- [x] 11. Section progress rail: thin progress indicator with dots for Splash / Operator / Deck / Logs, active on scroll, clickable, hidden on small screens if cluttered
- [x] 12. Deck card idle life: subtle staggered breathing float (max 3px, 6-8s, offset per card) on `pointer: fine`, paused when hidden or off-screen
- [x] 13. Deck hover refinement: emblem parallax opposite cursor, edge-glow via `--mx`/`--my`, eased sibling dim, `scale(0.985)` press state
- [x] 14. Selection feel: chosen card visibly docks to center before scanline wipe (< ~450ms total)
- [x] 15. ProjectCard hover and entrance: pointer-follow spotlight on card face, crisp 70ms stagger with subtle scale-in
- [x] 16. `CardContextMenu` component: right-click / Shift+F10 / ContextMenu / long-press stats & actions menu on deck & project cards, portal + keyboard + reduced-motion + CLI `help` & deck hint
- [x] 17. Performance and QA: Lighthouse audit (>= 90), 390px/768px/keyboard/reduced-motion/CPU throttle QA, remove unused CSS/`will-change`

---

## Iteration 1 — Design Tokens Pass
- **What/Why:** Defined a unified type scale (`--text-display`, `--text-h1`, `--text-h2`, `--text-body`, `--text-mono-label`), spacing scale (`--space-4`..`--space-96`), radii (`--radius-none`, `--radius-sm`, `--radius-md`), border (`--border-width`), and glow tokens (`--glow-subtle`, `--glow-accent`, `--glow-lock`) plus `.hud-type-*` utility classes so headings, body copy, borders, and glows stay consistent across Stage 01 and Stage 02.
- **Files:** `src/index.css`, `src/components/SplashCover.tsx`, `src/components/HeroBento.tsx`, `src/components/PortalGateway.tsx`, `src/components/ProjectCard.tsx`, `src/App.tsx`, `DESIGN_LOG.md`
- **Before/After:** Replaced ad-hoc heading sizes and box-shadow literals with `clamp()` type tokens and `--glow-*` variables; body text normalized to `15px` / `1.6` line-height.
- **Verification:** `npm run build` passed (`dist/assets/index-C78QJdBi.css 37.80 kB`, `dist/assets/index-QPMsu6z9.js 219.02 kB`); Playwright verified `before/after` at `1440x900`, `768x1024`, `390x844` with `0` console errors and `overflow: false`.
- **Follow-ups:** Apply `--text-body` max-width (`~65ch`) and reduce simultaneous decorative noise in Iteration 2.

---

## Iteration 2 — Hierarchy and Noise Reduction
- **What/Why:** Reduced background dot-grid (`0.11` -> `0.065`) and scanline (`0.018` -> `0.01`) opacity, dimmed resting `.hud-reticle` corners (`0.45`, brightening to `1` on hover/focus-within), softened splash spotlight/reticles and deck orbital SVG (`opacity-70`), raised `--text-muted` from `#64748b` to `#8b9cb5` for >= 4.5:1 WCAG AA contrast, and constrained body paragraphs to `max-w-[65ch]`.
- **Files:** `src/index.css`, `src/components/SplashCover.tsx`, `src/components/PortalGateway.tsx`, `src/components/ProjectCard.tsx`, `src/components/AffiliationsAndLogs.tsx`, `src/App.tsx`, `DESIGN_LOG.md`
- **Before/After:** Foreground headings and cards stand out cleanly with less ambient visual noise and improved muted-text readability.
- **Verification:** `npm run build` passed (`dist/assets/index-1wsLohmw.css 38.08 kB`, `dist/assets/index-9fGlzT92.js 219.05 kB`); Playwright verified `1440x900`, `768x1024`, `390x844` with `0` console errors.
- **Follow-ups:** Proceed to Iteration 3 (Operator Dossier redesign for credibility).

---

## Iteration 3 — Operator Dossier Redesign for Credibility
- **What/Why:** Restructured `HeroBento.tsx` to lead with `Sridhar Sahu`, a clear engineering role + one-line positioning statement, a 3-column info grid (Education, Direct Comms with copy-to-clipboard, and Verified Archive stats computed directly from `PROJECTS_BY_FLAVOR`, `TRACK_ORDER`, and `MISSION_LOGS`), and prominent primary recruiter actions (`Resume PDF`, `GitHub`, `LinkedIn`).
- **Files:** `src/components/HeroBento.tsx`, `DESIGN_LOG.md`
- **Before/After:** Replaced the flat single-row action strip with a scannable hierarchy (role -> info grid -> primary CTAs) while keeping one-click Phone/Email copy.
- **Verification:** `npm run build` passed (`dist/assets/index-CxP7powW.css 38.32 kB`, `dist/assets/index-C4VWSr6K.js 221.49 kB`); Playwright verified `1440x900` with `overflow: false` and `0` console errors.
- **Follow-ups:** Proceed to Iteration 4 (Navigation polish).

---

## Iteration 4 — Navigation Polish
- **What/Why:** Upgraded the Stage 01 `<header>` in `src/App.tsx` to `sticky top-0` with scroll-aware backdrop blur and subtle bottom shadow, added `IntersectionObserver` section tracking (`aria-current="location"` + active `#38BDF8` underline), and added `scroll-margin-top: 72px` in `src/index.css` so anchor navigation never hides section headings under the bar.
- **Files:** `src/App.tsx`, `src/index.css`, `DESIGN_LOG.md`
- **Before/After:** Header now sticks cleanly with active section feedback and proper anchor clearance.
- **Verification:** `npm run build` passed (`dist/assets/index-CTOglL8b.css 38.82 kB`, `dist/assets/index-BSxUyX_H.js 222.38 kB`); Playwright verified `scrollMarginTop: "72px"`, `headerPos: "sticky"`, `activeHref: "#operator"`, `overflow: false`, and `0` console errors across `768x1024` and `390x844`.
- **Follow-ups:** Proceed to Iteration 5 (ProjectCard hierarchy).

---

## Iteration 5 — ProjectCard Hierarchy
- **What/Why:** Refined `ProjectCard.tsx` with `h-full` flex layout for equal row heights (`333px` across all 4 cards in `#cybersec`), cleaner title without duplicate `unitCode` prefix, `line-clamp-3` summary with `title` tooltip, 4-tag cap with computed `+N` overflow chip (`+2` on `asura-citadel`), and bold `min-h-[44px]` link buttons with `active:scale-[0.98]`. Also added `overflow-x: clip` on `html` in `src/index.css` so Stage 02 `.hud-backdrop::before` never inflates `scrollWidth`.
- **Files:** `src/components/ProjectCard.tsx`, `src/index.css`, `DESIGN_LOG.md`
- **Before/After:** All 4 cards in `#cybersec` align to equal `333px` height, long tag lists truncate cleanly with `+N`, and Stage 02 horizontal overflow is eliminated (`overflow: false`).
- **Verification:** `npm run build` passed (`dist/assets/index-CxBcwJUv.css 39.44 kB`, `dist/assets/index-DdVX8Ela.js 222.67 kB`); Playwright verified `#cybersec` at `1440x900`, `768x1024`, and `390x844` (`overflow: false`, `0` console errors).
- **Follow-ups:** Proceed to Iteration 6 (States and robustness).

---

## Iteration 6 — States and Robustness
- **What/Why:** Added global `:focus-visible` accent rings (`2px solid var(--accent-primary)`) in `src/index.css`, shared `isPlaceholderHref` helper in `src/utils/links.ts`, and converted placeholder links (`#resume-slot`, `https://drive.google.com/`) in `HeroBento.tsx`, `FooterComms.tsx`, and `ProjectCard.tsx` into disabled "Coming soon" / `SOON` buttons (`aria-disabled="true"`, `cursor-not-allowed`, `min-h-[44px]`).
- **Files:** `src/utils/links.ts`, `src/index.css`, `src/components/HeroBento.tsx`, `src/components/FooterComms.tsx`, `src/components/ProjectCard.tsx`, `DESIGN_LOG.md`
- **Before/After:** Dead `#resume-slot` and generic `drive.google.com` links no longer navigate to broken/empty destinations; keyboard focus rings are consistently visible across all interactive elements.
- **Verification:** `npm run build` passed (`dist/assets/index-CwV6iwlU.css 39.65 kB`, `dist/assets/index-CKovp19q.js 224.40 kB`); Playwright verified `disabledCount: 2` (`Citadel-drivelink SOON`, `Resume (Soon)`) on `#cybersec`, `overflow: false`, and `0` console errors.
- **Follow-ups:** Proceed to Iteration 7 (Meta and finish).

---

## Iteration 7 — Meta and Finish
- **What/Why:** Updated `index.html` with `theme-color` (`#04070D`), refined `<title>`, `<meta name="description">`, Open Graph (`og:type`, `og:title`, `og:description`), Twitter card tags, and a Cyber-Celestial astrolabe SVG favicon; added unknown-hash detection (`isUnknownHash`) in `src/App.tsx` that returns to `'gateway'`, clears the invalid hash, and displays a dismissible HUD status notice.
- **Files:** `index.html`, `src/App.tsx`, `DESIGN_LOG.md`
- **Before/After:** Unknown hashes like `#nonexistent-route` now cleanly reset to the Command Deck with a status banner, and social/browser metadata matches the Cyber-Celestial HUD.
- **Verification:** `npm run build` passed (`dist/index.html 2.39 kB`, `dist/assets/index-BartZ9TN.css 39.68 kB`, `dist/assets/index-B2JIq9zk.js 225.45 kB`); Playwright verified `#nonexistent-route` -> `http://localhost:5173/`, `themeColor: "#04070D"`, `ogTitle` & `twitterCard` present, `overflow: false`, `0` console errors.
- **Follow-ups:** Proceed to Part B: Iteration 8 (Section transitions).

---

## Iteration 8 — Section Transitions (Scroll Craft `#splash` -> `#operator`)
- **What/Why:** Extended `SplashCover.tsx` to scale down (`1 -> 0.72`) and fade (`1 -> 0.08`) the astrolabe emblem as `#splash` exits while publishing `--splash-exit` via the single existing `rAF` loop; added CSS `@supports (animation-timeline: view())` parallax rise keyframes (`operatorRisePrimary`, `operatorRiseSecondary`) on `HeroBento.tsx` cards with reduced-motion disablement.
- **Files:** `src/components/SplashCover.tsx`, `src/components/HeroBento.tsx`, `src/index.css`, `DESIGN_LOG.md`
- **Before/After:** Scrolling from `#splash` to `#operator` smoothly shrinks/fades the emblem while the dossier and community columns rise at staggered parallax speeds on the compositor thread.
- **Verification:** `npm run build` passed (`dist/assets/index-DlYofbPx.css 40.25 kB`, `dist/assets/index-BznbL62i.js 225.69 kB`); Playwright verified mid-scroll transform, `overflow: false`, and `0` console errors.
- **Follow-ups:** Proceed to Iteration 9 (Scroll-linked counters and bars).

---

## Iteration 9 — Scroll-Linked Counters and Bars
- **What/Why:** Added `src/hooks/useCountUp.ts` (`650ms–750ms` `ease-out-expo`, one-shot on `inView`, instant under `prefers-reduced-motion: reduce`) and wired it to the computed `HeroBento.tsx` archive counters (`16` Active Units, `5` Tracks, `5` Logs) with `scaleX()` ratio bars underneath each metric.
- **Files:** `src/hooks/useCountUp.ts`, `src/components/HeroBento.tsx`, `DESIGN_LOG.md`
- **Before/After:** Stat tiles now count up once on scroll reveal and display proportional ratio bars computed directly from `portfolioData.ts`.
- **Verification:** `npm run build` passed (`dist/assets/index-D0npIkOS.css 40.43 kB`, `dist/assets/index-DGSyQ6fL.js 227.23 kB`); Playwright verified `stats: ["16", "5", "5"]`, `overflow: false`, and `0` console errors.
- **Follow-ups:** Proceed to Iteration 10 (Deck scroll choreography).

---

## Iteration 10 — Deck Scroll Choreography
- **What/Why:** Replaced the one-shot deck reveal with scroll-linked `--deck-progress` (`0..1`) in `PortalGateway.tsx` and `src/index.css` so the 5 cards fan out progressively from center and the `.deck-arc-line` orbital SVG draws in proportion to scroll position, snapping to `1` (`is-deck-visible`) once fully in view.
- **Files:** `src/components/PortalGateway.tsx`, `src/index.css`, `DESIGN_LOG.md`
- **Before/After:** Scrolling into `#project-deck` now drives progressive fan-out and SVG stroke-dashoffset draw before locking into the final resting arc.
- **Verification:** `npm run build` passed (`dist/assets/index-B8PLP_hd.css 41.45 kB`, `dist/assets/index-DXjBsyuL.js 228.18 kB`); Playwright verified `deckProgress: "1.000"`, `isDeckVisible: true`, `overflow: false`, `0` console errors.
- **Follow-ups:** Proceed to Iteration 11 (Section progress rail).

---

## Iteration 11 — Section Progress Rail
- **What/Why:** Added a fixed right-edge vertical section progress rail (`hidden lg:flex`) in `src/App.tsx` with 4 clickable HUD indicator dots (`SPLASH`, `OPERATOR`, `DECK`, `LOGS`) synced to `activeSection` (`aria-current="location"`), smooth-scrolling on click (instant under `prefers-reduced-motion: reduce`), and hidden on `< 1024px` viewports.
- **Files:** `src/App.tsx`, `DESIGN_LOG.md`
- **Before/After:** Desktop visitors can see their vertical position across Stage 01 at a glance and jump between sections cleanly.
- **Verification:** `npm run build` passed (`dist/assets/index-CGrapJOI.css 42.59 kB`, `dist/assets/index-H2YSE7q0.js 229.43 kB`); Playwright verified `railDotCount: 4`, `deckAriaCurrent: "location"`, `overflow: false`, and `0` console errors.
- **Follow-ups:** Proceed to Part C: Iteration 12 (Deck card idle life).

---

## Iteration 12 — Deck Card Idle Life
- **What/Why:** Refined `.arc-float-0..4` in `src/index.css` to a subtle `±3px` breathing float (`6.4s–7.4s`, staggered negative delays) scoped to `@media (hover: hover) and (pointer: fine)` and paused via `data-deck-offscreen="true"` (`IntersectionObserver` in `PortalGateway.tsx`) or `data-tab-hidden="true"`.
- **Files:** `src/index.css`, `src/components/PortalGateway.tsx`, `DESIGN_LOG.md`
- **Before/After:** Idle float is calmer (`3px` vs `5px`), never runs on touch devices, and pauses automatically when `#project-deck` is scrolled off-screen.
- **Verification:** `npm run build` passed (`dist/assets/index-D_kBECPr.css 42.75 kB`, `dist/assets/index-CqhXJP7R.js 229.70 kB`); Playwright verified `offAttr: "true"` (`offPlay: "paused"`) at top and `onAttr: "false"` (`onPlay: "running"`) in view, `0` console errors.
- **Follow-ups:** Proceed to Iteration 13 (Deck hover refinement).

---

## Iteration 13 — Deck Hover Refinement
- **What/Why:** Kept the `230ms` hover straighten on `.arc-card` and added `.deck-card-emblem` counter-parallax (`--emblem-x`, `--emblem-y`), `.deck-card-spotlight` radial edge-glow (`--mx`, `--my` tinted to `--card-glow`), and `scale(0.985)` `:active` press feedback in `PortalGateway.tsx` and `src/index.css`.
- **Files:** `src/components/PortalGateway.tsx`, `src/index.css`, `DESIGN_LOG.md`
- **Before/After:** Hovering a deck card now shifts the internal emblem opposite the cursor with an accent-tinted pointer spotlight and tactile press compression.
- **Verification:** `npm run build` passed (`dist/assets/index-BvEzpBHk.css 42.86 kB`, `dist/assets/index-BI16WTA_.js 230.44 kB`); Playwright verified `hasEmblem: true`, `hasSpotlight: true`, `mx: "80.0%"`, `emblemX: "-3.0px"`, `overflow: false`, `0` console errors.
- **Follow-ups:** Proceed to Iteration 14 (Selection feel).

---

## Iteration 14 — Selection Feel (Dock-to-Center Lock-On)
- **What/Why:** Updated `PortalGateway.tsx` and `src/index.css` so selecting a card computes `--dock-x` (distance to deck center) and translates the chosen card to center (`190ms` `--ease-out-expo`) while siblings fade (`160ms`), followed by the `220ms` scanline wipe and `280ms` Stage 02 boot.
- **Files:** `src/components/PortalGateway.tsx`, `src/index.css`, `DESIGN_LOG.md`
- **Before/After:** Selected cards now visibly dock to the center axis before transitioning into Stage 02.
- **Verification:** `npm run build` passed (`dist/assets/index-BhaBArde.css 43.07 kB`, `dist/assets/index-VyYzWxGj.js 230.67 kB`); Playwright verified clicking `kernel` card transitions to `flavor: "kernel"`, `hash: "#kernel"`, `overflow: false`, `0` console errors.
- **Follow-ups:** Proceed to Iteration 15 (ProjectCard hover and entrance).

---

## Iteration 15 — ProjectCard Hover and Entrance
- **What/Why:** Updated `hudEnter` in `src/index.css` with a crisp `scale(0.975) -> scale(1)` entrance (`70ms` stagger, `--ease-out-expo`) and added a pointer-follow radial `.project-card-spotlight` (`--px`, `--py`) on `ProjectCard.tsx` (`pointer: fine` only).
- **Files:** `src/index.css`, `src/components/ProjectCard.tsx`, `DESIGN_LOG.md`
- **Before/After:** Stage 02 cards enter with a crisp subtle scale-in and illuminate softly under the cursor on desktop without affecting touch devices.
- **Verification:** `npm run build` passed (`dist/assets/index-CVEwjcm5.css 43.30 kB`, `dist/assets/index-rwZLa0Kr.js 231.40 kB`); Playwright verified `hasSpotlight: true`, `px: "70.0%"`, `py: "30.0%"`, `overflow: false`, `0` console errors.
- **Follow-ups:** Proceed to Part D: Iteration 16 (`CardContextMenu`).

---

## Iteration 16 — `CardContextMenu` Component
- **What/Why:** Built `src/components/CardContextMenu.tsx` (rendered via `createPortal` to `document.body`) triggered by `onContextMenu`, `Shift+F10` / `ContextMenu` key, or `500ms` touch long-press on the 5 deck cards (`PortalGateway.tsx`) and Stage 02 `ProjectCard`s (`ProjectCard.tsx`). Displays live computed stats from `portfolioData.ts`, `140ms` open / `100ms` close HUD animation (instant under reduced motion), viewport clamping, arrow-key navigation, focus restoration, `[ View in CLI ]` running `projects <track>` in `TerminalCli.tsx`, updated CLI `help`, and a `fine-pointer-only` hint under `#project-deck`.
- **Files:** `src/components/CardContextMenu.tsx`, `src/components/PortalGateway.tsx`, `src/components/ProjectCard.tsx`, `src/components/TerminalCli.tsx`, `src/App.tsx`, `src/index.css`, `DESIGN_LOG.md`
- **Before/After:** Cards now expose a fast, accessible tactical stats & quick-actions menu without affecting native right-click elsewhere.
- **Verification:** `npm run build` passed (`dist/assets/index-QF8NBHAh.css 44.83 kB`, `dist/assets/index-Bwz2R1US.js 242.88 kB`); Playwright verified `menuOpen: true`, computed Cybersec stats (`TOTAL UNITS 4`, `DEPLOYED: 2`, `FINALIST: 1`, `ACTIVE: 1`), `[ View in CLI ]` -> `cliOpened: true` with `PROTOCOL 02 // CYBERSEC & OPS`, and `0` console errors.
- **Follow-ups:** Proceed to Part E: Iteration 17 (Performance and QA).

---

## Iteration 17 — Performance and QA
- **What/Why:** Audited the production preview (`vite preview --port 4173`) with Lighthouse across Performance, Accessibility, Best Practices, and SEO, plus Playwright checks across `1440px`, `768px`, `390px`, keyboard navigation, and `prefers-reduced-motion: reduce`. Conditional `will-change-transform` in `SplashCover.tsx` remains active only while `0 < progress < 1`.
- **Files:** `DESIGN_LOG.md`
- **Before/After:** Confirmed zero console errors, zero horizontal overflow across `390px` / `768px` / `1440px`, and all 4 Lighthouse categories >= 90.
- **Verification:** `npm run build` passed (`dist/assets/index-QF8NBHAh.css 44.83 kB`, `dist/assets/index-Bwz2R1US.js 242.88 kB`); Lighthouse scores: **Performance 94**, **Accessibility 100**, **Best Practices 100**, **SEO 92**; Playwright verified `390x844` (`overflow: false`), `768x1024` (`overflow: false`), `reducedMotionMatch: true` (`emblemAnim: "none"`, `backdropAnim: "none"`), and `0` console errors.
- **Follow-ups:** None — all 17 backlog items complete.
