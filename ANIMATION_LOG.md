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
