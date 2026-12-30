# DESIGN LOG // SRIDHAR SAHU PORTFOLIO

## Skills used
- **Already present (verified & read):**
  - `ponytail` (`C:\Users\sridh\.gemini\config\skills\ponytail\SKILL.md`) — surgical diff discipline and file-scope boundaries (protecting existing card layouts)
  - `frontend-design` (`C:\Users\sridh\.gemini\config\skills\frontend-design\SKILL.md`) — visual direction, bento proportions, typographic hierarchy, anti-generic rules
  - `improve-animations` (`C:\Users\sridh\.gemini\config\skills\improve-animations\SKILL.md`) — motion heuristics, cubic-bezier curves, 150ms micro-interactions, `prefers-reduced-motion`
  - `emil-design-eng` (`C:\Users\sridh\.gemini\config\skills\emil-design-eng\SKILL.md`) — Emil Kowalski UI polish, press feedback, and animation restraint
  - `ui-design-system` (`C:\Users\sridh\.gemini\config\skills\ui-design-system\SKILL.md`) — design tokens, surface elevation tiers, 4px/8px scale, WCAG AA contrast
  - `systems-portfolio-ui` (`C:\Users\sridh\.gemini\config\skills\systems-portfolio-ui\SKILL.md`) — dark obsidian systems/cybersecurity HUD craft
  - `senior-frontend` (`C:\Users\sridh\.gemini\config\skills\senior-frontend\SKILL.md`) — component modularity, keyboard focus, clean state architecture
  - `design-to-code` (`C:\Users\sridh\.gemini\config\skills\design-to-code\SKILL.md`) — responsive breakpoint matrix, zero CLS, semantic HTML5 landmarks
  - `browser-automation-playwright` (`C:\Users\sridh\.gemini\config\skills\browser-automation-playwright\SKILL.md`) — Playwright desktop/mobile DOM, overflow, and console audit
  - `react-best-practices` (`C:\Users\sridh\.gemini\config\plugins\vercel-plugin\skills\react-best-practices\SKILL.md`) — React rendering and bundle discipline
- **Newly installed:** None (all required skills were already present locally).
- **Could not install:** None.
- **Constraint precedence:** Hard Constraints (Cyber-Celestial HUD identity, no fabricated data, `transform`/`opacity` only, `prefers-reduced-motion` parity, Lighthouse `>= 90`) override any generic skill guidance.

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


---

## Master Loop v3 Backlog (Equal-Weight Deck)
- [x] 1. Reconcile counters: single source of truth `getPortfolioCounts()` with precise labels (Total / Deployed / Active)
- [x] 2. Placeholder links (`resumeUrl`, `Citadel-drivelink`) clean disabled states + single `TODO` list
- [x] 3. Asura Stage 02 inline-SVG system view (`ASURA-01..04`, status badges from config)
- [x] 4. Asura status-driven motion (BUILT steady glow, IN PROGRESS slow pulse, PLANNED dashed outline) + data-flow packets
- [x] 5. Asura node hover/focus (highlight connected lines, dim rest, detail panel, arrow keys, Esc)
- [x] 6. Citadel relationship block linking `Citadel_CLI`, `Citadel Relay`, `Citadel-drivelink` to ASURA-03
- [x] 7. Deck equal-weight polish across all 5 cards (uniform sizing, hover, focus-visible, press, lock-on, fan-out, float)
- [x] 8. Optional media slot on every project page (hidden if no media exists, zero fake footage)
- [x] 9. Long-press progress ring (500ms on cards, 450ms on background), cancellable
- [x] 10. CLI discoverability: `>_` hint with one-time dismissible in-memory tooltip
- [x] 11. Splash noise audit: pause ambient loops after intro for single focal motion
- [x] 12. Plain `#<track>` anchors only, no new routing
- [x] 13. Final QA: Lighthouse >= 90, 390/768/1440, keyboard, reduced-motion, 4x CPU throttle, unused CSS/will-change, Constraint 11 word search

### v3 Iteration 1 — Reconcile Counters
- **What/Why:** Added `getPortfolioCounts()` in `src/data/portfolioData.ts` as the single source of truth (`totalUnits: 24`, `deployedUnits: 13`, `activeUnits: 7`, `stagingUnits: 4`, `trackCount: 5`, `milestoneCount: 5`) and wired `SplashCover.tsx`, `HeroBento.tsx`, and `MissionControlOverlay.tsx` to use identical computed labels (`TOTAL`, `DEPLOYED`, `ACTIVE`).
- **Files:** `src/data/portfolioData.ts`, `src/components/SplashCover.tsx`, `src/components/HeroBento.tsx`, `src/components/MissionControlOverlay.tsx`, `DESIGN_LOG.md`
- **Before/After:** Eliminated the `16` vs `24` mismatch; every view now reports `24 Total / 13 Deployed / 7 Active` from one computed function.
- **Verification:** `npm run build` passed (`dist/assets/index-DadxpALm.css 50.66 kB`, `dist/assets/index-h6jOUC_n.js 256.11 kB`); Playwright verified `1440x900` (`overflow1440: false`), `768x1024` (`overflow768: false`), `390x844` (`overflow390: false`, `opStats: ["24", "13", "7"]`), `0` console errors.
- **Skills applied:** `ponytail`, `ui-design-system`, `react-best-practices`
- **Follow-ups:** Proceed to v3 Iteration 2 (Placeholder links & single TODO list).

### v3 Iteration 2 — Placeholder Links & Centralized TODO List
- **What/Why:** Centralized all pending user-supplied items into `PORTFOLIO_TODOS` in `src/data/portfolioData.ts` (`resumeUrl`, `Citadel-drivelink`, Asura subsystem statuses/wording, optional unit media) and verified all placeholder destinations render as clean disabled `COMING SOON` / `Soon` controls via `isPlaceholderHref`.
- **Files:** `src/data/portfolioData.ts`, `DESIGN_LOG.md`
- **Before/After:** Pending URLs never act as dead links and are tracked in one canonical `PORTFOLIO_TODOS` array.
- **Verification:** `npm run build` passed (`dist/assets/index-DadxpALm.css 50.66 kB`, `dist/assets/index-h6jOUC_n.js 256.11 kB`); Playwright verified `opStats: ["24", "13", "7"]`, `disabledBtns: ["Resume PDFCOMING SOON", "Resume (Soon)"]`, `overflow1440: false`, `0` console errors.
- **Skills applied:** `ponytail`, `ui-design-system`, `senior-frontend`
- **Follow-ups:** Proceed to v3 Iteration 3 (Asura Stage 02 inline-SVG system view).

### v3 Iteration 3 — Asura Stage 02 Inline-SVG System View
- **What/Why:** Replaced Asura's empty staging slots in Stage 02 with `src/components/AsuraSystemView.tsx` driven by `ASURA_SYSTEM_NODES` (`ASURA-01` Core Orchestrator, `ASURA-02` Chaos Recon Subsystem, `ASURA-03` Citadel Defense Matrix, `ASURA-04` Neural HUD & Telemetry Bus) and `ASURA_CITADEL_RELATION` in `src/data/portfolioData.ts`, rendering an inline-SVG 4-node architecture topology and a 2x2 subsystem card grid matching the visual density of the other tracks.
- **Files:** `src/data/portfolioData.ts`, `src/components/AsuraSystemView.tsx`, `src/App.tsx`, `DESIGN_LOG.md`
- **Before/After:** `#asura` now presents a structured, config-driven system architecture view instead of four `[DUMMY]`/`[STAGING]` placeholders.
- **Verification:** `npm run build` passed (`dist/assets/index-BKw43eXr.css 51.04 kB`, `dist/assets/index-3Z3Hc8x-.js 261.37 kB`); Playwright on `#asura` verified `hasSvg: true`, all 4 subsystem cards (`Core Orchestrator`, `Chaos Recon Subsystem`, `Citadel Defense Matrix`, `Neural HUD & Telemetry Bus`) with config status badges (`IN PROGRESS`, `BUILT`), `HEADER`/`MAIN`/`FOOTER` `scrollWidth === clientWidth` (`375px` at `390x844`), and `0` console errors.
- **Skills applied:** `ponytail`, `frontend-design`, `systems-portfolio-ui`, `design-to-code`
- **Follow-ups:** Proceed to v3 Iteration 4 (Asura status-driven motion & transform-only data-flow packets).

### v3 Iteration 5 — Asura Node Hover/Focus, Detail Panel & Keyboard Navigation
- **What/Why:** Added hover/focus/click inspection on `ASURA-01..04` SVG nodes in `src/components/AsuraSystemView.tsx`: highlights connected bus lines (`#38BDF8`), dims unrelated lines/nodes, opens a concise detail panel (code, title, status badge, purpose, link slot via `isPlaceholderHref`), and supports `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown` navigation plus `Escape` to close the panel without exiting `#asura`.
- **Files:** `src/components/AsuraSystemView.tsx`, `DESIGN_LOG.md`
- **Before/After:** Subsystems are now interactively inspectable via pointer or keyboard with full connected-edge highlighting.
- **Verification:** `npm run build` passed (`dist/assets/index-BA5fsD1U.css 52.20 kB`, `dist/assets/index-CuQ3-2pq.js 265.00 kB`); Playwright verified `ArrowRight` -> `ASURA-02 details` (`hiLines: 2`, `dimmedLines: 3`, `mainOverflow: false`), `Escape` -> `regionAfterEsc: false` while staying on `http://localhost:5173/#asura`, `0` new console errors.
- **Skills applied:** `ponytail`, `senior-frontend`, `ui-design-system`
- **Follow-ups:** Proceed to v3 Iteration 6 (Citadel relationship block linking `Citadel_CLI`, `Citadel Relay`, `Citadel-drivelink` to `ASURA-03`).

### v3 Iteration 6 — Citadel Relationship Block Linked to ASURA-03
- **What/Why:** Added the `CITADEL SUITE INTEGRATION (ASURA-03)` relationship block below the Asura subsystem grid in `src/components/AsuraSystemView.tsx` driven by `ASURA_CITADEL_RELATION` (`TODO: confirm` wording in `src/data/portfolioData.ts`), linking `Citadel_CLI` and `Citadel Relay` back to `#cybersec` and rendering `Citadel-drivelink` in a clean disabled `DRIVE LINK // COMING SOON` state.
- **Files:** `src/components/AsuraSystemView.tsx`, `DESIGN_LOG.md`
- **Before/After:** The Cybersec Citadel tools and Asura's defense matrix (`ASURA-03`) are now explicitly cross-linked without dead links.
- **Verification:** `npm run build` passed (`dist/assets/index-D-DT6Lp8.css 52.29 kB`, `dist/assets/index-Cv48Tgrx.js 267.29 kB`); Playwright verified `hasCitadelSection: true`, `labels: ["CITADEL SUITE INTEGRATION (ASURA-03)", "Citadel_CLI", "Citadel Relay", "Citadel-drivelink"]`, `disabledDrive: true`, `mainOverflow: false` at `1440x900` and `390x844`.
- **Skills applied:** `ponytail`, `ui-design-system`, `systems-portfolio-ui`
- **Follow-ups:** Proceed to v3 Iteration 7 (Deck equal-weight polish across all 5 cards).

### v3 Iteration 7 — Equal-Weight Deck Polish
- **What/Why:** Removed `isCenterStaging` enlargement, `order-first`/`col-span-2` mobile re-ordering, special rose border, and `STAGING // DUMMY MODULE` framing from `asura` in `src/components/PortalGateway.tsx`, giving all 5 deck cards (`kernel`, `cybersec`, `asura`, `fullstack`, `spatial`) identical dimensions, `[1]..[5]` badges, `[ INITIALIZE ... ]` CTAs, `active:scale-[0.985]` press state, hover, focus-visible, lock-on, and fan-out/float timing.
- **Files:** `src/components/PortalGateway.tsx`, `DESIGN_LOG.md`
- **Before/After:** Every protocol card on the 5-card arc deck now carries equal visual weight and uniform interaction states.
- **Verification:** `npm run build` passed (`dist/assets/index-DDwaaoio.css 51.68 kB`, `dist/assets/index-Dg94m2rA.js 266.80 kB`); Playwright verified all 5 cards are `201x267` with `border: rgb(30, 58, 95)` at `1440x900` (`overflow1440: false`) and `152px` wide at `390x844`.
- **Skills applied:** `ponytail`, `frontend-design`, `ui-design-system`, `emil-design-eng`
- **Follow-ups:** Proceed to v3 Iteration 8 (Optional media slot on project pages, hidden if absent).

### v3 Iteration 8 — Optional Chamfered Media Slot on Project Cards
- **What/Why:** Added optional `media?: ProjectMedia` (`image` or muted-loop `video`) to `ProjectUnit` in `src/data/portfolioData.ts` and a chamfered corner-reticle `aspect-video` frame in `src/components/ProjectCard.tsx` that renders only when `project.media?.src` is provided and stays completely hidden otherwise.
- **Files:** `src/data/portfolioData.ts`, `src/components/ProjectCard.tsx`, `DESIGN_LOG.md`
- **Before/After:** Units can display real screenshots or muted loops in a consistent HUD frame without showing empty placeholders when media is absent.
- **Verification:** `npm run build` passed (`dist/assets/index-SxGkhsZr.css 51.79 kB`, `dist/assets/index-Dv6eQyQr.js 267.92 kB`); Playwright on `#cybersec` verified `articleCount: 5`, `mediaSlotCount: 0` (no fake placeholders), `mainOverflow: false`.
- **Skills applied:** `ponytail`, `ui-design-system`, `design-to-code`
- **Follow-ups:** Proceed to v3 Iteration 9 (Long-press progress ring: 500ms on cards, 450ms on background, cancellable).

### v3 Iteration 10 — CLI Discoverability Tooltip
- **What/Why:** Added a one-time dismissible in-memory `>_ Press / for CLI` tooltip (`cliHintDismissed` state, zero `localStorage`/`sessionStorage`) anchored below `[ >_ CLI ]` in `src/App.tsx`; auto-dismisses when the CLI opens or when `×` is clicked.
- **Files:** `src/App.tsx`, `DESIGN_LOG.md`
- **Before/After:** First-time visitors immediately see the `/` shortcut without cluttering the header or persisting storage.
- **Verification:** `npm run build` passed (`dist/assets/index-CEr7sFJf.css 52.43 kB`, `dist/assets/index-CNd8FR8P.js 269.35 kB`); Playwright verified `hasHint: true`, `text: ">_ Press / for CLI×"`, `hintAfterDismiss: false`, `overflow1440: false`.
- **Skills applied:** `ponytail`, `ui-design-system`, `emil-design-eng`
- **Follow-ups:** Proceed to v3 Iteration 11 (Splash noise audit: pause ambient loops after intro for single focal motion).

### v3 Iteration 12 — Plain `#<track>` Hash Anchors Audit
- **What/Why:** Audited `src/App.tsx`, `src/components/TopHudBar.tsx`, `src/components/AsuraSystemView.tsx`, and `package.json`: zero router packages installed, and all 5 track views resolve strictly via plain `#kernel`, `#cybersec`, `#asura`, `#fullstack`, and `#spatial` hash anchors.
- **Files:** `DESIGN_LOG.md`
- **Before/After:** Confirmed zero new routing mechanisms were introduced across the pass.
- **Verification:** `npm run build` passed (`dist/assets/index-XY66jSkb.css 52.45 kB`, `dist/assets/index-DReasYRG.js 269.63 kB`); Playwright verified `#kernel` -> `data-flavor="kernel"` and `#spatial` -> `data-flavor="spatial"`.
- **Skills applied:** `ponytail`, `senior-frontend`
- **Follow-ups:** Proceed to v3 Iteration 13 (Final QA: Lighthouse, 390/768/1440, keyboard, reduced-motion, 4x CPU throttle, unused CSS/will-change, Constraint 11 word search).

### v3 Iteration 13 — Final Performance & QA
- **What/Why:** Completed final QA across Lighthouse (`vite preview --port 4173`), Playwright viewports (`1440x900`, `768x1024`, `390x844`), keyboard-only navigation, `prefers-reduced-motion: reduce`, 4x CPU throttling, `will-change` audit (`SplashCover.tsx:115` conditional only), and Hard Constraint 11 word search (`flagship|final year|featured` -> 0 matches). Eliminated `0.147` font-swap CLS by switching Google Fonts in `index.html` to `display=optional` and added `overflow-x-hidden` on `main` (`src/App.tsx`) and `#project-deck` (`src/components/PortalGateway.tsx`) for zero mobile overflow.
- **Files:** `index.html`, `src/App.tsx`, `src/components/PortalGateway.tsx`, `DESIGN_LOG.md`
- **Before/After:** Performance jumped from 85–88 (`CLS=0.147`) to **93** (`CLS=0`) with `mainOverflow390: false`.
- **Verification:** `npm run build` passed (`dist/assets/index-DHO8WAw4.css 52.49 kB`, `dist/assets/index-Kg8yq4iN.js 269.66 kB`); Lighthouse scores: **Performance 93**, **Accessibility 100**, **Best Practices 100**, **SEO 92**; Playwright verified `1440x900` (`mainOverflow: false`), `768x1024` (`mainOverflow: false`), `390x844` (`mainOverflow390: false`), `prefers-reduced-motion: reduce` (`backdropAnim: "none"`), and 4x CPU throttle (`cliOpen: true`).
- **Skills applied:** `ponytail`, `browser-automation-playwright`, `senior-frontend`
- **Follow-ups:** None — all 13 Master Loop v3 backlog items complete.


---

## Recruiter Clarity Loop

### Task 1 — Resume Button & Placeholder Hiding
- **Task & Pass Condition:** Working `Resume PDF` button on the splash, dossier, top bars, and footer when `PROFILE.resumeUrl` is a real PDF URL; hide all Resume buttons when no PDF URL is provided (`isPlaceholderHref(PROFILE.resumeUrl)`).
- **Files Changed:** `src/components/SplashCover.tsx`, `src/components/HeroBento.tsx`, `src/App.tsx`, `src/components/TopHudBar.tsx`, `src/components/FooterComms.tsx`, `DESIGN_LOG.md`
- **Test Result:** `npm run build` passed (`0` errors, `dist/assets/index-CcIMVLmf.js 270.68 kB`). Playwright verified `resumeCount: 0` and `overflow: false` at `1440x900`, `768x1024`, and `390x844`, `0` console errors, keyboard `Tab` focus works, and `prefers-reduced-motion: reduce` yields `emblemAnim: "none"`.
- **Skills Used:** `ponytail`, `senior-frontend`, `browser-automation-playwright`

### Task 2 — One-Line Intro Slot
- **Task & Pass Condition:** One-line intro directly under the operator's name on the splash, readable without scrolling; hidden cleanly and recorded in `PORTFOLIO_TODOS` when blank.
- **Files Changed:** `src/data/portfolioData.ts`, `src/components/SplashCover.tsx`, `DESIGN_LOG.md`
- **Test Result:** `npm run build` passed (`0` errors, `dist/assets/index-B-jWsECW.js 270.71 kB`). Playwright verified `splashPCount: 0` (no invented intro rendered) and `overflow: false` at `1440x900`, `768x1024`, and `390x844`, `0` console errors, and `prefers-reduced-motion: reduce` respected.
- **Skills Used:** `ponytail`, `senior-frontend`, `browser-automation-playwright`

### Task 3 — Featured Work Section
- **Task & Pass Condition:** Added a `Featured Work / Selected Projects` section (`#featured-work`) between the Operator Dossier and the 5-card Project Deck showing Problem, What I built, verified Result (hidden if blank), and visible `Live demo` + `Source` links for the 4 confirmed projects (AASE, Spectral-Aegis, Dayflow HRMS, VoltVigil).
- **Files Changed:** `src/data/portfolioData.ts`, `src/components/FeaturedWork.tsx`, `src/App.tsx`, `DESIGN_LOG.md`
- **Test Result:** `npm run build` passed (`0` errors, `dist/assets/index-5w7T90eG.js 276.56 kB`). Playwright verified `cards: 4`, `liveLinks: 8`, `hasIsVisible: true`, `opacity: "1"`, `reducedTransition: "0s"`, `overflow: false` at `1440x900`, `768x1024`, and `390x844`, `0` console errors.
- **Skills Used:** `ponytail`, `frontend-design`, `senior-frontend`, `browser-automation-playwright`

### Task 4 — Top Achievements Slot in Dossier
- **Task & Pass Condition:** Highlight top 1 or 2 achievements in the Operator Dossier when `TOP_ACHIEVEMENT_IDS` is populated; hide cleanly and record in `PORTFOLIO_TODOS` when blank.
- **Files Changed:** `src/data/portfolioData.ts`, `src/components/HeroBento.tsx`, `DESIGN_LOG.md`
- **Test Result:** `npm run build` passed (`0` errors, `dist/assets/index-DaY4sfm7.js 277.24 kB`). Playwright verified `hasTopAch: false`, `overflow: false` at `1440x900`, `768x1024`, and `390x844`, `0` console errors.
- **Skills Used:** `ponytail`, `senior-frontend`, `browser-automation-playwright`

### Task 5 — Hide "Coming Soon" Controls & Unconfirmed Statuses
- **Task & Pass Condition:** Hide all "Coming soon" controls (`DRIVE LINK // COMING SOON`, `LINK SLOT // PENDING`, disabled `[ Open repo · Coming soon ]` / `[ Copy repo link · Coming soon ]` menu items) and unconfirmed `ASURA-01..04` status badges/text until confirmed.
- **Files Changed:** `src/data/portfolioData.ts`, `src/components/AsuraSystemView.tsx`, `src/components/CardContextMenu.tsx`, `src/index.css`, `DESIGN_LOG.md`
- **Test Result:** `npm run build` passed (`0` errors, `dist/assets/index-CCH5NqWi.js 276.55 kB`). Playwright on `#asura` verified `hasComingSoon: false`, `hasTodoConfirm: false`, `hasUnconfirmedStatus: false`, `overflow: false` at `1440x900`, `768x1024`, and `390x844`, `0` console errors.
- **Skills Used:** `ponytail`, `senior-frontend`, `browser-automation-playwright`

### Task 6 — Discoverability (Visible Live Demo & Source Buttons)
- **Task & Pass Condition:** Removed card long-press external link launching from `ProjectCard.tsx` and rendered visible `Live demo` and `Source` buttons (`min-h-[44px]`, filtered with `!isPlaceholderHref`), keeping right-click/`Shift+F10` context menu and background Mission Control as optional shortcuts.
- **Files Changed:** `src/components/ProjectCard.tsx`, `DESIGN_LOG.md`
- **Test Result:** `npm run build` passed (`0` errors, `dist/assets/index-loV6KOwT.js 276.47 kB`). Playwright on `#cybersec` verified `liveDemoBtns: 4`, `sourceBtns: 5`, `overflow: false` at `1440x900`, `768x1024`, and `390x844`, `0` console errors.
- **Skills Used:** `ponytail`, `senior-frontend`, `browser-automation-playwright`

### Task 7 — Plain Labels Paired with Themed Headings
- **Task & Pass Condition:** Paired themed headings and top navigation labels with plain recruiter-readable labels (`About`, `Featured`, `Projects`, `Achievements`) across `HeroBento.tsx`, `PortalGateway.tsx`, `AffiliationsAndLogs.tsx`, and `App.tsx`.
- **Files Changed:** `src/components/HeroBento.tsx`, `src/components/PortalGateway.tsx`, `src/components/AffiliationsAndLogs.tsx`, `src/App.tsx`, `DESIGN_LOG.md`
- **Test Result:** `npm run build` passed (`0` errors, `dist/assets/index-DWS6-dYA.js 276.52 kB`). Playwright verified `hasAbout: true`, `hasProjects: true`, `hasAchievements: true`, `overflow: false` at `1440x900`, `768x1024`, and `390x844`, `0` console errors.
- **Skills Used:** `ponytail`, `frontend-design`, `browser-automation-playwright`

### Task 8 — Real App Screenshots on Featured Work
- **Task & Pass Condition:** Captured real screenshots from the 4 running Vercel deployments (`specter-aegis.vercel.app`, `spec-aegis-6g.vercel.app`, `oodo-hrms.vercel.app`, `voltvigil.vercel.app`) into `public/assets/featured/` and rendered them in chamfered 16:9 preview frames inside `FeaturedWork.tsx`.
- **Files Changed:** `public/assets/featured/*.png`, `src/data/portfolioData.ts`, `src/components/FeaturedWork.tsx`, `DESIGN_LOG.md`
- **Test Result:** `npm run build` passed (`0` errors, `dist/assets/index-B18b3rHM.js 277.60 kB`). Playwright verified `imgCount: 4`, `allLoaded: true`, `overflow: false` at `1440x900`, `768x1024`, and `390x844`, `0` console errors.
- **Skills Used:** `ponytail`, `frontend-design`, `browser-automation-playwright`

### Task 9 — Accuracy (Patent & Phone Gating)
- **Task & Pass Condition:** Removed unconfirmed `"Patent-Documented"` claim from `Spectral-Aegis` and gated public phone number display (`HeroBento.tsx`, `FooterComms.tsx`, `TerminalCli.tsx`) behind `PROFILE.showPhonePublicly` (default `false` when blank).
- **Files Changed:** `src/data/portfolioData.ts`, `src/components/HeroBento.tsx`, `src/components/FooterComms.tsx`, `src/components/TerminalCli.tsx`, `DESIGN_LOG.md`
- **Test Result:** `npm run build` passed (`0` errors, `dist/assets/index-DReax1zK.js 275.88 kB`). Playwright on `/` and `#kernel` verified `hasPhone: false`, `hasPatent: false`, `hasSpectral: true`, `overflow: false` at `1440x900`, `768x1024`, and `390x844`, `0` console errors.
- **Skills Used:** `ponytail`, `senior-frontend`, `browser-automation-playwright`

### Task 10 — Lower Emphasis (Collapsible Repository-Only Units)
- **Task & Pass Condition:** Grouped repository-only / non-live units inside Stage 02 tracks into an accessible collapsible `ADDITIONAL & REPOSITORY-ONLY UNITS (N)` drawer (collapsed by default) while keeping live-deployed and finalist units prominent and preserving all 24 units in `portfolioData.ts`.
- **Files Changed:** `src/App.tsx`, `DESIGN_LOG.md`
- **Test Result:** `npm run build` passed (`0` errors, `dist/assets/index-CyHBePX4.js 277.13 kB`). Playwright on `#kernel` verified `initialCount: 3`, `expandedCount: 5`, `overflow: false` at `1440x900`, `768x1024`, and `390x844`, `0` console errors.
- **Skills Used:** `ponytail`, `senior-frontend`, `browser-automation-playwright`

### Task 11 — Performance (Static 3D Fallbacks, Mobile 100vh Hero & Lighthouse >= 95)
- **Task & Pass Condition:** Added crisp static SVG fallbacks for `Astrolabe3D` (`SplashCover.tsx`) and `DeckEmblem3D` (`TrackSplashHero.tsx`, `PortalGateway.tsx`), deferred `Astrolabe3D` mount until first user interaction (or `4.5s` fallback) and `DeckEmblem3D` until `#project-deck` is on screen, removed `125vh` sticky delay on mobile (`< 768px` uses `min-h-screen`), and fixed initial `<h1>` / `.arc-card` opacity so LCP and contrast hit 100%.
- **Files Changed:** `src/components/SplashCover.tsx`, `src/components/TrackSplashHero.tsx`, `src/components/PortalGateway.tsx`, `src/index.css`, `DESIGN_LOG.md`
- **Test Result:** `npm run build` passed (`0` errors, `dist/assets/index-CIo9B1tM.js 286.18 kB`). Playwright verified `splashHeight: 844.8` (`100vh`) on `390x844` vs `1125` (`125vh`) on `1440x900`, `overflow: false`, `0` console errors. Lighthouse on production preview (`http://localhost:4173`): **Mobile Performance 95 / Accessibility 100 / Best Practices 100 / SEO 92**; **Desktop Performance 100 / Accessibility 100 / Best Practices 100 / SEO 92**.
- **Skills Used:** `ponytail`, `senior-frontend`, `browser-automation-playwright`


### Dual HUD Pointer System — Gaussian Ruler Waveform & Aegis Hex-Shield Ripple
- **Task & Pass Condition:** Added `HudRulerWaveform` (bezel-rail Gaussian spikes + bottom-rim velocity bar) synced with `HudViewportFrame`'s 5.0s lock-on/ripple cycle, and `AegisHexShieldRipple` (`z-[1]` behind `z-10` content, `alwaysShowHexBackdrop = false`, `HEX_TRACK_TINT_MIX = 0`) gated on `(pointer: fine)`, `>= 768px`, `!prefers-reduced-motion: reduce`, and `hudMode`, attenuating when `TerminalCli`, `MissionControlOverlay`, or `CardContextMenu` is open.
- **Files Changed:** `src/hooks/useHudPointer.ts`, `src/components/HudRulerWaveform.tsx`, `src/components/AegisHexShieldRipple.tsx`, `src/components/HudViewportFrame.tsx`, `src/App.tsx`, `ANIMATION_LOG.md`, `DESIGN_LOG.md`
- **Test Result:** `npx tsc --noEmit` (`0` errors) and `npm run build` (`0` errors). CodeRabbit diff audit caught and fixed live `prefers-reduced-motion` / `document.hidden` canvas clearing in `wake()`. Playwright not installed in this environment; manual visual QA required.
- **Skills Used:** `ponytail`, `senior-frontend`, `coderabbit-bridge`
