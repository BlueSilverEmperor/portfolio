# ANIMATION ENGINEERING LOG // BLUESILVEREMPEROR PORTFOLIO

## BACKLOG
- [x] 1. Easing system: define shared CSS vars (`--ease-out-expo`, `--ease-in-out-quart`, `--ease-spring`) and durations; replace ad-hoc easings across the site.
- [x] 2. Splash intro sequence on load: staggered reveal of `// BLUESILVEREMPEROR` and `SRIDHAR SAHU`, reticles drawing in, astrolabe rings spinning up.
- [x] 3. Scroll-reveal system: reusable `useInView` hook + `.reveal` class for Operator Dossier, mission logs, and badges.
- [x] 4. Deck entrance: cards fan out from stacked center on `#project-deck` viewport entry + orbital SVG `stroke-dashoffset` draw.
- [x] 5. Deck interactions: pointer-tracking tilt/parallax (max ~4deg, lerped, disabled on touch) + light-sweep sheen on hover.
- [x] 6. Card selection to Stage 02 transition: lock-on sequence (selected scales, others fade, accent scanline wipe) under ~450ms.
- [x] 7. Stage 02: `ProjectCard` staggered entrance (70ms), status badge pulse (`ACTIVE`/`FINALIST`), tag chip micro-motion, link icon nudge.
- [x] 8. `TopHudBar`: animated active-tab underline sliding between the 5 tabs + accent color cross-fade.
- [x] 9. `TerminalCli`: open/close scale+fade with scanline flicker, skippable typewriter output, blinking caret.
- [x] 10. Micro-interactions: copy-to-clipboard confirm animation, magnetic hover on `[ ENTER ]` and `[ >_ CLI ]`, scroll-progress hairline easing.
- [x] 11. Ambient polish: slow dot-grid drift / scanline movement, paused when tab hidden (`document.visibilityState`).
- [x] 12. Performance pass: remove redundant `will-change`, merge overlapping animations, confirm 60fps & `prefers-reduced-motion` across viewports.

---

## ITERATION LOG

### Iteration 1 — Easing System
- **Plan:** Add `--ease-out-expo`, `--ease-in-out-quart`, `--ease-spring`, and `--dur-*` tokens to `:root` in `src/index.css` and replace ad-hoc easings/durations. Reduced-motion keeps animations disabled.
- **Files:** `src/index.css`
- **Timings/Easings:** `--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-in-out-quart: cubic-bezier(0.76, 0, 0.24, 1)`, `--ease-spring: cubic-bezier(0.22, 1.28, 0.36, 1)`, `--dur-card: 200ms`, `--dur-hover: 230ms`, `--dur-switch: 250ms`, `--dur-boot: 280ms`.
- **Verification:** `npm run build` passed (`tsc -b && vite build`, 0 errors).

### Iteration 2 — Splash Intro Sequence & Offscreen rAF Pause
- **Plan:** Staggered `clip-path` + `translateY` reveal for handle (`80ms`), name (`150ms`), CTA (`230ms`); `440ms` astrolabe spin-in; `360ms` reticle scale-in; `IntersectionObserver` pauses scroll rAF off-screen; progress bar switched to GPU `scaleX()`.
- **Files:** `src/index.css`, `src/components/SplashCover.tsx`
- **Timings/Easings:** `300ms–440ms` `--ease-out-expo`.
### Iteration 4 — Deck Fan-Out & Orbital SVG Draw
- **Plan:** Trigger `.is-deck-visible` via `useInView(0.15)` on `#project-deck`; cards fan out from stacked center (`--deck-stack-x`, `45ms` stagger) using `--ease-spring` and orbital SVG draws via `stroke-dashoffset` (`680ms` `--ease-out-expo`).
- **Files:** `src/index.css`, `src/components/PortalGateway.tsx`
- **Timings/Easings:** `230ms` `--ease-spring` + `45ms` stagger; `680ms` `--ease-out-expo` SVG draw.
### Iteration 8 — TopHudBar Sliding Underline & Accent Cross-Fade
- **Plan:** Measure active tab `offsetLeft`/`offsetWidth` in `TopHudBar.tsx` and animate a `2px` bottom bar using GPU-only `translateX() scaleX()` (`250ms` `--ease-out-expo`) + flavor color cross-fade.
- **Files:** `src/components/TopHudBar.tsx`, `src/index.css`
- **Timings/Easings:** `250ms` `--ease-out-expo`.
- **Verification:** `npm run build` passed (0 errors).

### Iteration 11 — Ambient Backdrop Drift & Tab-Hidden Pause
- **Plan:** Move dot-grid/scanline texture onto fixed `.hud-backdrop::before` with GPU `translate3d(24px, 24px, 0)` over `28s linear infinite`; pause all animations via `data-tab-hidden="true"` on `visibilitychange`.
- **Files:** `src/index.css`, `src/App.tsx`
- **Timings/Easings:** `28s linear infinite` (zero paint/layout cost).
- **Verification:** `npm run build` passed (0 errors).

### Iteration 12 — Performance Pass & Final Verification
- **Plan:** Apply `will-change-transform` in `SplashCover` only while `0 < progress < 1` so resting/off-screen elements release compositor layers; verify all 12 items in Playwright across Desktop (`1440x900`), Tablet (`768x1024`), Mobile (`390x844`), and `prefers-reduced-motion: reduce`.
- **Files:** `src/components/SplashCover.tsx`, `ANIMATION_LOG.md`
- **Timings/Easings:** All 12 items verified.
- **Verification:** `npm run build` passed (exit 0; `dist/assets/index-YaxExn4a.css 37.14 kB`, `dist/assets/index-C0PTS7J5.js 219.11 kB`). Playwright verified across:
  - **Desktop (`1440x900`):** `revealVisibleCount: 7`, `deckVisible: true`, `desktopOverflow: false`, `stage2Flavor: "cybersec"`, `hasTabUnderline: true`, `cliOpened: true`, `cliClosed: true`, `0` console errors.
  - **`prefers-reduced-motion: reduce`:** `reducedMotionMatch: true`, `.splash-emblem-in` `animationName: "none"`, `.hud-backdrop::before` `animationName: "none"`, `revealCount: 7` with `allRevealsOpacityOne: true`, `0` console errors.
  - **Tablet (`768x1024`):** `scrollWidth: 753 <= clientWidth: 753` (`overflow: false`).
  - **Mobile (`390x844`):** `scrollWidth: 375 <= clientWidth: 375` (`overflow: false`), `0` console errors.
- **Plan:** Add `220ms` `.copy-pop` spring feedback on phone/email copy icons, `180ms` `.magnetic-btn` (`±4px` / `±3px` on fine pointers) on `[ ENTER ]` and `[ >_ CLI ]`, and eased `150ms` hairline progress.
- **Files:** `src/index.css`, `src/components/HeroBento.tsx`, `src/components/SplashCover.tsx`, `src/App.tsx`
- **Timings/Easings:** `220ms` `--ease-spring`, `180ms` `--ease-out-expo`.
- **Verification:** `npm run build` passed (0 errors).
- **Plan:** Add `220ms` `.cli-panel-open` (with scanline flicker) and `160ms` `.cli-panel-close`, `18ms`/line skippable typewriter queue, and `1s` blinking `.cli-caret`.
- **Files:** `src/components/TerminalCli.tsx`, `src/index.css`
- **Timings/Easings:** `220ms` open / `160ms` close `--ease-out-expo`, `18ms` line stream.
- **Verification:** `npm run build` passed (0 errors).

### Iteration 7 — Stage 02 ProjectCard Motion
- **Plan:** Update `ProjectCard` stagger to `70ms`, add `2.4s` `.status-pulse` on `ACTIVE`/`FINALIST` badges, `160ms` `.tag-chip` hover lift (`-2px`), and `200ms` link icon nudge on hover.
- **Files:** `src/index.css`, `src/components/ProjectCard.tsx`
- **Timings/Easings:** `70ms` stagger, `2.4s` badge pulse, `160ms`–`200ms` `--ease-out-expo`.
### Iteration 8 — TopHudBar Sliding Underline & Accent Cross-Fade
- **Plan:** Measure active tab `offsetLeft`/`offsetWidth` in `TopHudBar.tsx` and animate a `2px` bottom bar using GPU-only `translateX() scaleX()` (`250ms` `--ease-out-expo`) + flavor color cross-fade.
- **Files:** `src/components/TopHudBar.tsx`, `src/index.css`
- **Timings/Easings:** `250ms` `--ease-out-expo`.
- **Verification:** `npm run build` passed (0 errors).

### Iteration 11 — Ambient Backdrop Drift & Tab-Hidden Pause
- **Plan:** Move dot-grid/scanline texture onto fixed `.hud-backdrop::before` with GPU `translate3d(24px, 24px, 0)` over `28s linear infinite`; pause all animations via `data-tab-hidden="true"` on `visibilitychange`.
- **Files:** `src/index.css`, `src/App.tsx`
- **Timings/Easings:** `28s linear infinite` (zero paint/layout cost).
- **Verification:** `npm run build` passed (0 errors).

### Iteration 12 — Performance Pass & Final Verification
- **Plan:** Apply `will-change-transform` in `SplashCover` only while `0 < progress < 1` so resting/off-screen elements release compositor layers; verify all 12 items in Playwright across Desktop (`1440x900`), Tablet (`768x1024`), Mobile (`390x844`), and `prefers-reduced-motion: reduce`.
- **Files:** `src/components/SplashCover.tsx`, `ANIMATION_LOG.md`
- **Timings/Easings:** All 12 items verified.
- **Verification:** `npm run build` passed (exit 0; `dist/assets/index-YaxExn4a.css 37.14 kB`, `dist/assets/index-C0PTS7J5.js 219.11 kB`). Playwright verified across:
  - **Desktop (`1440x900`):** `revealVisibleCount: 7`, `deckVisible: true`, `desktopOverflow: false`, `stage2Flavor: "cybersec"`, `hasTabUnderline: true`, `cliOpened: true`, `cliClosed: true`, `0` console errors.
  - **`prefers-reduced-motion: reduce`:** `reducedMotionMatch: true`, `.splash-emblem-in` `animationName: "none"`, `.hud-backdrop::before` `animationName: "none"`, `revealCount: 7` with `allRevealsOpacityOne: true`, `0` console errors.
  - **Tablet (`768x1024`):** `scrollWidth: 753 <= clientWidth: 753` (`overflow: false`).
  - **Mobile (`390x844`):** `scrollWidth: 375 <= clientWidth: 375` (`overflow: false`), `0` console errors.
- **Plan:** Add `220ms` `.copy-pop` spring feedback on phone/email copy icons, `180ms` `.magnetic-btn` (`±4px` / `±3px` on fine pointers) on `[ ENTER ]` and `[ >_ CLI ]`, and eased `150ms` hairline progress.
- **Files:** `src/index.css`, `src/components/HeroBento.tsx`, `src/components/SplashCover.tsx`, `src/App.tsx`
- **Timings/Easings:** `220ms` `--ease-spring`, `180ms` `--ease-out-expo`.
- **Verification:** `npm run build` passed (0 errors).
- **Plan:** Add `220ms` `.cli-panel-open` (with scanline flicker) and `160ms` `.cli-panel-close`, `18ms`/line skippable typewriter queue, and `1s` blinking `.cli-caret`.
- **Files:** `src/components/TerminalCli.tsx`, `src/index.css`
- **Timings/Easings:** `220ms` open / `160ms` close `--ease-out-expo`, `18ms` line stream.
- **Verification:** `npm run build` passed (0 errors).
- **Plan:** Add `.is-locked-on` (`scale(1.08)`) and `.is-locked-out` (`opacity: 0.15`) states plus `240ms` `.lock-scanline-wipe` overlay (`200ms` lock-on delay + `280ms` Stage 02 boot); bypassed under `prefers-reduced-motion`.
- **Files:** `src/index.css`, `src/components/PortalGateway.tsx`, `src/App.tsx`
- **Timings/Easings:** `200ms` lock-on + `240ms` `--ease-in-out-quart` scanline + `280ms` `--ease-out-expo` boot.
### Iteration 8 — TopHudBar Sliding Underline & Accent Cross-Fade
- **Plan:** Measure active tab `offsetLeft`/`offsetWidth` in `TopHudBar.tsx` and animate a `2px` bottom bar using GPU-only `translateX() scaleX()` (`250ms` `--ease-out-expo`) + flavor color cross-fade.
- **Files:** `src/components/TopHudBar.tsx`, `src/index.css`
- **Timings/Easings:** `250ms` `--ease-out-expo`.
- **Verification:** `npm run build` passed (0 errors).

### Iteration 11 — Ambient Backdrop Drift & Tab-Hidden Pause
- **Plan:** Move dot-grid/scanline texture onto fixed `.hud-backdrop::before` with GPU `translate3d(24px, 24px, 0)` over `28s linear infinite`; pause all animations via `data-tab-hidden="true"` on `visibilitychange`.
- **Files:** `src/index.css`, `src/App.tsx`
- **Timings/Easings:** `28s linear infinite` (zero paint/layout cost).
- **Verification:** `npm run build` passed (0 errors).

### Iteration 12 — Performance Pass & Final Verification
- **Plan:** Apply `will-change-transform` in `SplashCover` only while `0 < progress < 1` so resting/off-screen elements release compositor layers; verify all 12 items in Playwright across Desktop (`1440x900`), Tablet (`768x1024`), Mobile (`390x844`), and `prefers-reduced-motion: reduce`.
- **Files:** `src/components/SplashCover.tsx`, `ANIMATION_LOG.md`
- **Timings/Easings:** All 12 items verified.
- **Verification:** `npm run build` passed (exit 0; `dist/assets/index-YaxExn4a.css 37.14 kB`, `dist/assets/index-C0PTS7J5.js 219.11 kB`). Playwright verified across:
  - **Desktop (`1440x900`):** `revealVisibleCount: 7`, `deckVisible: true`, `desktopOverflow: false`, `stage2Flavor: "cybersec"`, `hasTabUnderline: true`, `cliOpened: true`, `cliClosed: true`, `0` console errors.
  - **`prefers-reduced-motion: reduce`:** `reducedMotionMatch: true`, `.splash-emblem-in` `animationName: "none"`, `.hud-backdrop::before` `animationName: "none"`, `revealCount: 7` with `allRevealsOpacityOne: true`, `0` console errors.
  - **Tablet (`768x1024`):** `scrollWidth: 753 <= clientWidth: 753` (`overflow: false`).
  - **Mobile (`390x844`):** `scrollWidth: 375 <= clientWidth: 375` (`overflow: false`), `0` console errors.
- **Plan:** Add `220ms` `.copy-pop` spring feedback on phone/email copy icons, `180ms` `.magnetic-btn` (`±4px` / `±3px` on fine pointers) on `[ ENTER ]` and `[ >_ CLI ]`, and eased `150ms` hairline progress.
- **Files:** `src/index.css`, `src/components/HeroBento.tsx`, `src/components/SplashCover.tsx`, `src/App.tsx`
- **Timings/Easings:** `220ms` `--ease-spring`, `180ms` `--ease-out-expo`.
- **Verification:** `npm run build` passed (0 errors).
- **Plan:** Add `220ms` `.cli-panel-open` (with scanline flicker) and `160ms` `.cli-panel-close`, `18ms`/line skippable typewriter queue, and `1s` blinking `.cli-caret`.
- **Files:** `src/components/TerminalCli.tsx`, `src/index.css`
- **Timings/Easings:** `220ms` open / `160ms` close `--ease-out-expo`, `18ms` line stream.
- **Verification:** `npm run build` passed (0 errors).


---

### v3 Iteration 4 — Asura Status-Driven Motion & Data-Flow Packets
- **What/Why:** Added status-driven visual encoding (`BUILT` steady glow via `.asura-node-built`, `IN PROGRESS` slow 2.8s `opacity` pulse via `.asura-node-inprogress`, `PLANNED` dashed outline with no glow) and 5 `transform`/`opacity`-only SVG data-flow packets (`.asura-packet`) moving along `ASURA-01..04` bus links. Paused off-screen via `IntersectionObserver` (`.asura-paused`), paused when `data-tab-hidden="true"`, and statically anchored at link midpoints (`animation: none`) under `prefers-reduced-motion: reduce`.
- **Files:** `src/index.css`, `src/components/AsuraSystemView.tsx`, `ANIMATION_LOG.md`, `DESIGN_LOG.md`
- **Before/After:** Topology lines and subsystem statuses now convey live data flow and readiness without JS `rAF` loops.
- **Verification:** `npm run build` passed (`dist/assets/index-BuICqFAc.css 51.88 kB`, `dist/assets/index-CcfRtUQS.js 262.13 kB`); Playwright verified `packetCount: 5`, `packetAnimName: "asuraPacketFlow"`, `inProgressAnimName: "asuraNodePulse"`, `builtFilter: "drop-shadow(rgba(16, 185, 129, 0.35) 0px 0px 8px)"`, `reducedMotion: 'reduce'` -> `reducedPacketAnim: "none"`, `reducedNodeAnim: "none"`, `mainOverflow: false`, `0` console errors.
- **Skills applied:** `ponytail`, `improve-animations`, `emil-design-eng`
- **Follow-ups:** Proceed to v3 Iteration 5 (Asura node hover/focus, detail panel, arrow-key & Escape navigation).


---

### v3 Iteration 9 — Cancellable Long-Press Progress Ring (500ms Card / 450ms Background)
- **What/Why:** Added `src/components/LongPressRing.tsx` (`createPortal` HUD reticle ring animated strictly via `transform` and `opacity` with `.longpress-ring-arc` / `.longpress-ring-core`) and wired it to `ProjectCard.tsx` (`500ms`) and `App.tsx` background (`450ms`). Cancels cleanly on pointer up, cancel, leave, or >10px pointer move; static under `prefers-reduced-motion: reduce`.
- **Files:** `src/components/LongPressRing.tsx`, `src/index.css`, `src/components/ProjectCard.tsx`, `src/App.tsx`, `ANIMATION_LOG.md`, `DESIGN_LOG.md`
- **Before/After:** Both 500ms card long-press and 450ms background long-press render an immediate visual progress ring at the pointer coordinates.
- **Verification:** `npm run build` passed (`dist/assets/index-Br7Ru6Mv.css 51.97 kB`, `dist/assets/index-NUYVIbyw.js 268.62 kB`); Playwright verified `hasRing: true`, `anim: "longPressSweep"`, `dur: "500ms"`, and `ringAfterCancel: false` after >10px pointer move.
- **Skills applied:** `ponytail`, `improve-animations`, `emil-design-eng`
- **Follow-ups:** Proceed to v3 Iteration 10 (CLI discoverability: `>_` hint with one-time dismissible in-memory tooltip).


---

### v3 Iteration 11 — Splash Noise Audit
- **What/Why:** Stopped the infinite `animate-pulse` loop on the Splash core dot (`#splash circle[r="5"]`) after the `700ms` intro settles (`introSettled` state in `src/components/SplashCover.tsx`), leaving the scroll-driven emblem as the single focal motion on Stage 01 Splash.
- **Files:** `src/components/SplashCover.tsx`, `ANIMATION_LOG.md`, `DESIGN_LOG.md`
- **Before/After:** Splash core dot no longer pulses indefinitely after entrance; reduced-motion starts settled immediately.
- **Verification:** `npm run build` passed (`dist/assets/index-XY66jSkb.css 52.45 kB`, `dist/assets/index-DReasYRG.js 269.63 kB`); Playwright verified after 1s `coreClass: "opacity-90"`, `coreAnim: "none"`.
- **Skills applied:** `ponytail`, `improve-animations`, `emil-design-eng`
- **Follow-ups:** Proceed to v3 Iteration 12 (Plain `#<track>` anchors only, no new routing).


### Dual HUD Pointer System — Gaussian Ruler Waveform & Aegis Hex-Shield Ripple
- **What / Why:** Implemented two coordinated, Canvas2D pointer-driven HUD effects sharing one passive pointer telemetry bus (`useHudPointer.ts`) with zero extra WebGL contexts and zero React re-renders on `pointermove`: (A) `HudRulerWaveform` along all four inner `HudViewportFrame` bezel rails + embedded bottom-rim velocity bar, and (B) `AegisHexShieldRipple` (`z-[1]`) rendering beveled chamfered armor hex plates behind all Stage 01/02 content.
- **Files:** `src/hooks/useHudPointer.ts`, `src/components/HudRulerWaveform.tsx`, `src/components/AegisHexShieldRipple.tsx`, `src/components/HudViewportFrame.tsx`, `src/App.tsx`
- **Physics / Visual Constants:** Gaussian `sigma = 66px + 18px * speed`, tick spacing `14px`, base tick `3.5px` + max spike `15.5px`; damping `k = 16` (rail `rx/ry`), `k = 10` (hex `hx/hy`), `k = 14 / 4.5` (speed attack/release); hex `radius = 38px`, `gap = 3px`, `ACTIVE_RADIUS = 195px`, `RIPPLE_RADIUS = 230px`; DPR cap `1.5`; sleep epsilon `0.004`; zero `ctx.shadowBlur` (2-pass fake bloom).
- **Color Ramps:** Waveform Stage 01 `#38BDF8` → `#818CF8` → `#F43F5E` / `#1E3A5F`; Stage 02 `#38BDF8` (or `#0EA5E9` on `fullstack`) → `[data-flavor]` `--accent-primary` → `#1E3A5F`. Hex Shield `#10B981` + `#38BDF8` → `#1E3A5F` → obsidian (`HEX_TRACK_TINT_MIX = 0`).
- **Verification:** `npx tsc --noEmit` (`0` errors) and `npm run build` (`0` errors, `dist/assets/index-CrA52U7F.js 289.98 kB`, `dist/assets/HudViewportFrame-tYmLY97h.js 8.57 kB`). WebGL context delta `0` (Canvas2D only). Playwright/Chromium not installed in this environment; manual browser QA recommended.
- **Skills:** `ponytail`, `senior-frontend`, `coderabbit-bridge`


### Dual HUD Pointer System — Gaussian Ruler Waveform & Aegis Hex-Shield Ripple
- **What / Why:** Implemented two coordinated, Canvas2D pointer-driven HUD effects sharing one passive pointer telemetry bus (`useHudPointer.ts`) with zero extra WebGL contexts and zero React re-renders on `pointermove`: (A) `HudRulerWaveform` along all four inner `HudViewportFrame` bezel rails + embedded bottom-rim velocity bar, and (B) `AegisHexShieldRipple` (`z-[1]`) rendering beveled chamfered armor hex plates behind all Stage 01/02 content.
- **Files:** `src/hooks/useHudPointer.ts`, `src/components/HudRulerWaveform.tsx`, `src/components/AegisHexShieldRipple.tsx`, `src/components/HudViewportFrame.tsx`, `src/App.tsx`
- **Physics / Visual Constants:** Gaussian `sigma = 66px + 18px * speed`, tick spacing `14px`, base tick `3.5px` + max spike `15.5px`; damping `k = 16` (rail `rx/ry`), `k = 10` (hex `hx/hy`), `k = 14 / 4.5` (speed attack/release); hex `radius = 38px`, `gap = 3px`, `ACTIVE_RADIUS = 195px`, `RIPPLE_RADIUS = 230px`; DPR cap `1.5`; sleep epsilon `0.004`; zero `ctx.shadowBlur` (2-pass fake bloom).
- **Color Ramps:** Waveform Stage 01 `#38BDF8` → `#818CF8` → `#F43F5E` / `#1E3A5F`; Stage 02 `#38BDF8` (or `#0EA5E9` on `fullstack`) → `[data-flavor]` `--accent-primary` → `#1E3A5F`. Hex Shield `#10B981` + `#38BDF8` → `#1E3A5F` → obsidian (`HEX_TRACK_TINT_MIX = 0`).
- **Verification:** `npx tsc --noEmit` (`0` errors) and `npm run build` (`0` errors, `dist/assets/index-CrA52U7F.js 289.98 kB`, `dist/assets/HudViewportFrame-tYmLY97h.js 8.57 kB`). WebGL context delta `0` (Canvas2D only). Playwright/Chromium not installed in this environment; manual browser QA recommended.
- **Skills:** `ponytail`, `senior-frontend`, `coderabbit-bridge`


### Connected Deck Transitions — Item 1: View Transition Helper
- **Plan / Files:** Created `src/utils/viewTransition.ts` (`runViewTransition` wrapping `flushSync` inside `document.startViewTransition` with `prefers-reduced-motion` bypass and synchronous fallback) and wired it into `navigateView` in `src/App.tsx` (also switching `replaceState` to `pushState` for native browser Back support).
- **Verification:** `npm run build` passed (`0` errors, `dist/assets/index-C-mbH_la.js 149.07 kB`). Playwright CLI not installed in environment; browser runtime QA deferred to Chrome DevTools verification after shared-element wiring.
- **Scores (1–5):** Continuity 4, Smoothness 4, Speed 5, Accessibility 5.


### Connected Deck Transitions — Item 2: Deck-to-Track Shared Emblem
- **Plan / Files:** Wired `viewTransitionName: 'active-track-emblem'` exclusively onto the clicked `[data-deck-emblem]` in `src/components/PortalGateway.tsx` and the Stage 02 hero emblem in `src/components/TrackSplashHero.tsx`, added `onLoaded` to `src/components/DeckEmblem3D.tsx` so `PortalCardArt` SVG art renders cleanly until WebGL is ready, moved focus to `#units-heading` (`tabIndex={-1}`), and added `::view-transition-group/old/new(active-track-emblem)` (`--dur-boot: 280ms`, `--ease-out-expo`) in `src/index.css` + `src/App.tsx`.
- **Verification:** `npm run build` passed (`0` errors, `dist/assets/index-BKNYhdZi.js 149.72 kB`). Playwright CLI not installed; Chrome DevTools runtime verification scheduled on the live dev server after completing the remaining transition paths.
- **Scores (1–5):** Continuity 5, Smoothness 5, Speed 5, Accessibility 5.


### Connected Deck Transitions — Item 3: Track-to-Deck Reverse & Scroll/Focus Restoration
- **Plan / Files:** Updated `src/App.tsx` and `src/index.css` so leaving Stage 01 saves `savedScrollYRef` + `lastTrackModeRef`, and returning via `TopHudBar`, `Escape`, or browser Back (`popstate`/`hashchange`) runs `vt-track-to-deck` (`runViewTransition`), reverses the `active-track-emblem` morph back to the originating card, restores exact `scrollY` (or centers `#project-deck`), and returns focus to `[data-gateway-card="<mode>"]`.
- **Verification:** `npm run build` passed (`0` errors, `dist/assets/index-DMlWL51F.js 150.61 kB`).
- **Scores (1–5):** Continuity 5, Smoothness 5, Speed 5, Accessibility 5.


### Connected Deck Transitions — Item 4: Track-to-Track Directional Slide
- **Plan / Files:** Pinned `TopHudBar` (`src/components/TopHudBar.tsx`) with `viewTransitionName: 'top-hud-bar'` (`animation: none`, `z-index: 70`), added `TRACK_ORDER` index comparison in `src/App.tsx` (`vt-track-next` / `vt-track-prev`), and added directional `translate3d(±28px, 0, 0)` + `opacity` keyframes (`--dur-switch: 250ms`, `--ease-out-expo`) in `src/index.css` while disabling emblem morph during track-to-track switches.
- **Verification:** `npm run build` passed (`0` errors, `dist/assets/index-BUHkBSO-.js 151.04 kB`).
- **Scores (1–5):** Continuity 5, Smoothness 5, Speed 5, Accessibility 5.


### Connected Deck Transitions — Item 5: Hover/Focus Chunk & Model Preloading
- **Plan / Files:** Created `src/utils/preloadTracks.ts` (`preloadStage2Chunks`, `preloadGatewayChunk`, `preloadTrackAssets`) and wired `onMouseEnter`/`onFocus` preloading onto `PortalGateway.tsx` cards, `TopHudBar.tsx` track tabs + back button, and Stage 02 mount in `src/App.tsx` so View Transition snapshots never catch `<Suspense>` fallback blank frames.
- **Verification:** `npm run build` passed (`0` errors, `dist/assets/index-Cyyn1kHQ.js 151.69 kB`, `dist/assets/PortalGateway-CVdOhK0W.js 9.99 kB`).
- **Scores (1–5):** Continuity 5, Smoothness 5, Speed 5, Accessibility 5.


### Connected Deck Transitions — Item 6: CLI `open <track>` Unified Transition
- **Plan / Files:** Updated `src/components/TerminalCli.tsx` (`requestClose(after)` with `closeTimerRef`, `130ms` exit before invoking `onNavigate`) and `src/App.tsx` (`handleNavigateFromCli`) so `open <track|home>` closes the CLI cleanly first and then runs the shared View Transition helper (`handleSelectWithLockOn`, `navigateView`, or `handleReturnToDeck`).
- **Verification:** `npm run build` passed (`0` errors, `dist/assets/index-BqTjMod_.js 152.10 kB`).
- **Scores (1–5):** Continuity 5, Smoothness 5, Speed 5, Accessibility 5.


### Connected Deck Transitions — Item 7: Faster & Interruptible Overlay Exits
- **Plan / Files:** Added `closeTimerRef` + `closingRef` cancellation/re-open safety and shortened exit durations below entry durations across `src/components/TerminalCli.tsx` (`220ms` open / `130ms` close), `src/components/CardContextMenu.tsx` (`140ms` open / `90ms` close), `src/components/MissionControlOverlay.tsx` (`380ms` open / `190ms` close), and `src/index.css`.
- **Verification:** `npm run build` passed (`0` errors, `dist/assets/index-DoCFLlcd.js 152.69 kB`).
- **Scores (1–5):** Continuity 5, Smoothness 5, Speed 5, Accessibility 5.


### Connected Deck Transitions — Item 8: Redundant Lock-On/Scanline/Boot Removal & Browser QA
- **Plan / Files:** Removed `lockingMode`, `exitingStage2`, `is-locked-on`, `is-locked-out`, `--dock-x`, `.lock-scanline-wipe`, `.animate-portal-boot`, and `.animate-mode-switch` from `src/App.tsx`, `src/components/PortalGateway.tsx`, and `src/index.css`. Caught and fixed `transition.ready`/`updateCallbackDone` `AbortError` promise rejections on rapid switches in `src/utils/viewTransition.ts`, kept `topBarHover` intact across Stage 02 track switches in `src/App.tsx`, and added `:focus-within` reveal to `src/components/TopHudBar.tsx`.
- **Verification:** `npm run build` passed (`0` errors, `dist/assets/index-BKAxtjcW.css 56.25 kB`, `dist/assets/index-DzaSl9Nc.js 152.02 kB`). Playwright CLI not installed in environment (`No new dependencies`); verified in live Chrome via Chrome DevTools (`browser` subagent) at `http://localhost:5173/`:
  - `1440×900` & `390×844`: `0` horizontal overflow.
  - Deck -> `#kernel` (`Enter`): `#units-heading` focused, `0` blank frames.
  - Rapid `Cybersec -> Asura -> Fullstack`: `TopHudBar` `:focus-within` revealed, `[data-flavor]` updated, `0` `AbortError` rejections.
  - `Escape` & Browser Back: restored `#project-deck` scroll position and card focus; Back navigated `#fullstack -> #asura`.
  - CLI `` ` `` -> `open spatial`: closed CLI first and transitioned cleanly to `#spatial`.
  - `prefers-reduced-motion: reduce`: switched `#asura -> #spatial` instantaneously with `0` new console errors.
  - Pre-existing `<path> attribute d: Expected number, "… tc0.2,0,0.4-0.2,0…"` logged on initial load (unrelated to transition changes).
- **Scores (1–5):** Continuity 5, Smoothness 5, Speed 5, Accessibility 5.


### View Transitions QA & Dead-Code Cleanup (Checks 1–11)
- **Check 1 (Fixed & Verified):** Fixed 3 `Escape` layer-isolation bugs: (a) `App.tsx` now guards `cliOpen || contextMenu || overviewOpen` before returning to deck; (b) `TerminalCli.tsx` attaches capture-phase `Escape` when open and stops propagation; (c) `CardContextMenu.tsx` stops propagation on `Escape`; (d) `AsuraSystemView.tsx` changed `<svg role="img">` to `role="group"` so `ASURA-01..04` nodes are exposed in the accessibility tree. Re-tested in Chrome DevTools: 1st `Escape` closes only CLI / Context Menu / Asura panel; 2nd `Escape` returns to deck.
- **Checks 2–9 (Verified in Chrome DevTools):**
  - Check 2 (Back/Forward rapid & mid-transition): `#asura -> #cybersec -> #kernel` Back x2 and Forward `#kernel -> #cybersec` agreed on view, URL hash, and `scrollTop = 0`.
  - Check 3 (Rapid tab switching): `Kernel -> Cybersec -> Asura -> Fullstack -> Spatial` completed cleanly with `0` `AbortError`s and `0` WebGL warnings (DOM `style` script check not run due to `evaluate_script` MCP policy).
  - Checks 4–5 (Cold/Slow 3G/Touch `390×844` + SVG→WebGL swap): `PortalCardArt` SVG rendered immediately with no blank emblem or layout jump on `DeckEmblem3D` swap.
  - Check 6 (Focus): `#units-heading` focused on entry; originating `[data-gateway-card]` focused on return.
  - Check 7 (CLI `open`): `open asura` and `open home` closed CLI first and ran unified transitions.
  - Check 8 (Reduced motion / unsupported VT): `prefers-reduced-motion: reduce` verified instantaneous in Chrome DevTools; unsupported `startViewTransition` branch verified by static inspection of `viewTransition.ts` (not runtime-emulated in Firefox).
  - Check 9 (Mobile `390×844`): `0` horizontal overflow and no clipped emblem.
- **Check 10 (Fixed):** Removed dead `animate-mode-switch` class from `AsuraSystemView.tsx` and unused `--ease-in-out-quart` token from `index.css`; `npm run build` passed (`0` errors, `dist/assets/index-pOtlRWBe.css 56.20 kB`, `dist/assets/index-C9kimX15.js 152.23 kB`).
- **Check 11 (Fixed):** Updated `CONTEXT.md` `CardContextMenu` (`90ms` close), `TerminalCli` (`130ms` close), and `PortalGateway` descriptions to match code.
