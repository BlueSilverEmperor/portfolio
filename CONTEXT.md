# PROJECT CONTEXT // SRIDHAR SAHU (`BlueSilverEmperor`) PORTFOLIO

## 1. Overview
A production-ready **Operator-First 5-Card Hard-Surface Command Deck Portfolio** built with **Vite 5 + React 18 + TypeScript + Tailwind CSS 3**, styled in a **Luminous Cyber-Celestial / Anime-Tactical HUD** aesthetic.

- **Stage 01 (`/` — Full-Viewport Splash Cover + Operator Dossier + Featured Work + 5-Card Semicircular Project Deck + Achievements):**
  - **Top Splash (`#splash`):** Full-viewport (`min-h-screen md:min-h-[125vh]` with sticky desktop `h-screen`) asymmetric 2-column Mecha-HUD Splash featuring left-aligned `// BLUESILVEREMPEROR`, stacked `SRIDHAR / SAHU`, optional `PROFILE.oneLineIntro`, chamfered `COMMAND DECK // 24 UNITS` scroll CTA (`Enter` key also scrolls), `[ HUD MODE ]` toggle, gated `RESUME` button, and the right-aligned **Blender 5.2 3D Astrolabe** (`Astrolabe3D.tsx` deferred until user interaction/idle with static SVG fallback) with **Scroll Craft**.
  - **Auto-Hide / Top-Edge Hover Frosted-Glass Top Bar & Section Rail:** Hidden by default across all pages; moving the cursor into the top `64px` zone for `15ms` reveals the fixed **frosted-glass top header** (`bg-[#04070D]/45 backdrop-blur-xl backdrop-saturate-150 border-white/[0.14]`), and moving below `92px` hides it again (suppressed when `HUD Mode` is active). Stage 01 also shows a scroll-revealed right-edge 4-section progress rail (`SPLASH`, `OPERATOR`, `DECK`, `LOGS`).
  - **Interactive 3D HUD Mode & Dual Pointer System (`HudViewportFrame.tsx`, `HudRulerWaveform.tsx`, `AegisHexShieldRipple.tsx`, `useHudPointer.ts`):** Toggled via `[ HUD MODE ]` on the splash or top bars (`hidden md:block`); mounts `public/assets/hud_frame.glb` (`FRAME_FIT_SCALE = 1.11`, DPR capped `1.5`, idle-window WebGL render skip) as a `pointer-events-none` fixed cockpit visor frame. Its 3D `TB_Tick_*` and `LR_Tick_*` ruler ticks combine the `5.0s` periodic Target Lock-On contraction/ripple with a Gaussian pointer waveform (`sigma = 72 + speed * 20`, Stage 01/02 `[data-flavor]` color ramps), paired with an embedded bottom-rim velocity bar (`HudRulerWaveform.tsx`) and a `z-[1]` Canvas2D **Aegis Hex-Shield Ripple** (`AegisHexShieldRipple.tsx`, Neon Emerald `#10B981` + Ice Cyan `#38BDF8` → `#1E3A5F`) behind all content, driven by a shared passive pointer bus (`useHudPointer.ts`) with `0` React re-renders on `pointermove` and attenuation while `TerminalCli`, `MissionControlOverlay`, or `CardContextMenu` is open.
  - **4-Side Mission Control Overview (`MissionControlOverlay`):** Long-pressing (`450ms`) on empty Stage 01 background smoothly minimises the landing page (`scale(0.42)` with `--ease-macos`) in the center and slides in 4 HUD Space panels from Top, Left, Right, and Bottom (`Escape` or click center to restore).
  - **Operator Dossier (`#operator` — `About · Operator Dossier`):** Displays Sridhar Sahu's NMIT education (`2029`), one-click copy email (`sridharsahu.nov07@gmail.com`) with `.copy-pop` feedback (phone gated by `PROFILE.showPhonePublicly`), gated `TOP_ACHIEVEMENT_IDS`, GitHub/LinkedIn/Resume links, and NMIT community leadership badges (GDG NMIT, OSCode NMIT, DataWiz Club).
  - **Featured Work (`#featured-work` — `Selected Projects`):** 2x2 grid between Dossier and Deck highlighting 4 deployed projects (**AASE**, **Spectral-Aegis**, **Dayflow HRMS**, **VoltVigil**) with real live app screenshots (`public/assets/featured/*.png`), Problem, What I built, verified Result (hidden if blank), and visible `Live demo` + `Source` buttons.
  - **5-Card Semicircular Project Deck (`#project-deck` — `Projects · Select System Protocol`):** Lazy-loaded via `IntersectionObserver` (`rootMargin: '900px 0px'`). All 5 equal-weight `aspect-[3/4]` cards render both their **1:1 3D Blender border (`border_<track>.glb`)** and **3D track emblem (`emblem_<track>.glb`)** inside a single WebGL context (`DeckCard3D.tsx`, 5 deck contexts total), with `pointer: fine` tilt and fan-out arc choreography.
  - **Verified Milestones & Mission Logs (`#mission-logs` — `Achievements · Verified Milestones & Mission Logs`):** Renders all 5 verified achievements beneath the deck with staggered `.reveal` fade + `12px` rise.
- **Stage 02 (`#kernel`, `#cybersec`, `#asura`, `#fullstack`, `#spatial` — Track Landing Heroes + Project Dossiers):**
  - Selecting any card (with hover/focus chunk + `.glb` preloading via `preloadTracks.ts`) runs `runViewTransition` (`document.startViewTransition` + `flushSync`, synchronous fallback when unsupported), morphing the clicked deck emblem (`view-transition-name: active-track-emblem`, with `PortalCardArt` SVG fallback until WebGL is ready) into the full-viewport (`min-h-screen md:min-h-[125vh]`) **Track Landing Hero (`TrackSplashHero.tsx`)** and moving focus to `#units-heading`. Returning via `[ ← OPERATOR & DECK ]`, `Escape`, or browser Back reverses the emblem morph and restores `#project-deck` scroll position + card focus. Track-to-track switches slide directionally by `TRACK_ORDER` (`vt-track-next`/`vt-track-prev`) while `TopHudBar` (`view-transition-name: top-hud-bar`) stays pinned still. Top-edge cursor hover (`15ms` dwell, disabled in HUD Mode) or `:focus-within` reveals the root-fixed **frosted-glass `TopHudBar`**, while `LogoWatermark3D.tsx` renders the track's `.glb` emblem as a subtle background watermark with scroll-revolving outer/inner/core 3D layers.
  - **Project Units & Collapsible Supporting Units:** Live/finalist units render in the primary 2-column grid with visible `Live demo` and `Source` buttons; repository-only units collapse behind an accessible `ADDITIONAL & REPOSITORY-ONLY UNITS (N)` toggle without removing any unit.
  - **Asura Track (`#asura`):** Renders `AsuraSystemView` (`ASURA-01..04` inline-SVG 4-node topology with `statusConfirmed`-gated status badges, `transform`-only data-flow packets, hover/focus/arrow-key/`Escape` inspection panel, 2x2 subsystem cards, and the `ASURA-03` Citadel relationship block).
  - Right-click / `Shift+F10` opens `CardContextMenu` as an optional shortcut with computed stats and actions.
- **Global Tactical CLI (`TerminalCli`):**
  - Accessible anywhere via **`[ >_ CLI ]`** in the header (with a one-time in-memory dismissible `>_ Press / for CLI` tooltip) or **`` ` ``** / **`Ctrl+K`** / **`/`** (`Escape` to close). Features `220ms` open / `130ms` interruptible close transitions, a single scrolling bash-like session (`visitor@sridhar:~$` following `cd`) with instant output and inline last-line input, a read-only virtual filesystem (`~/about.txt`, `~/contact.txt`, `~/achievements.log`, `~/projects/<track>/<project>.md` for all 24 units), quoted args, single-level pipes (`ls | grep x`), `pwd`/`ls [-a][-l]`/`cd`/`cat`/`tree`/`grep [-i]`/`echo`/`history`/`clear`/`whoami`/`date`/`help`/`man`/`open <track|project>`/`exit` (+ `tracks`/`projects`/`logs`/`contact` aliases), double-`Tab` completion, `Up`/`Down` history persisted until reload, `Ctrl+C`/`Ctrl+L`/`Ctrl+U`, shortcut isolation while typing, and mobile `dvh` sizing.

---

## 2. Tech Stack & Scripts
- **Framework:** React `^18.3.1`, TypeScript `^5.6.3`, Vite `^5.4.11`
- **Styling:** Tailwind CSS `^3.4.14` + CSS custom properties in [src/index.css](file:///c:/Users/sridh/Desktop/portfolio/src/index.css)
- **Icons & 3D:** `lucide-react` `^0.460.0`, `three` + `@types/three` (split via `vite.config.ts` `manualChunks` into `vendor-react`, `three-loaders`, `three-core`, plus lazy-loaded `Astrolabe3D`, `DeckEmblem3D`, `DeckCard3D`, `LogoWatermark3D`, and `HudViewportFrame` chunks for Blender 5.2 `.glb` models)
- **Fonts:** `Space Grotesk` (display/headings), `Inter` (body), `JetBrains Mono` (telemetry, IDs, pills)
- **Commands:**
  - `npm run dev` — Start local Vite dev server (`http://localhost:5173/`)
  - `npm run build` — Type-check (`tsc -b`) and build production bundle (`vite build` → `dist/`)
  - `npm run preview` — Preview production build locally

---

## 3. Repository File Map
| Path | Responsibility |
|---|---|
| `ANIMATION_LOG.md` | Animation engineering log (12 base + v3 motion iterations), timings, and Playwright verification results |
| `DESIGN_LOG.md` | Design & UI polish log (17 base + 13 Master Loop v3 iterations), Lighthouse scores (`93/100/100/92`), and QA results |
| `index.html` | Root HTML entry, non-CLS Google Fonts (`display=optional`), OG/Twitter meta, astrolabe SVG favicon |
| `scripts/build_astrolabe_glb.py` | Headless Blender 5.2 `bmesh` script generating `public/assets/astrolabe_emblem.glb` |
| `scripts/build_deck_emblems.py` | Headless Blender 5.2 `bmesh` script generating the 5 track emblem `.glb` models (`emblem_*.glb`) |
| `scripts/build_kernel_border_glb.py` | Headless Blender 5.2 `bmesh` script generating the 5 track 3D card border `.glb` models (`border_*.glb`) |
| `scripts/build_hud_frame_glb.py` | Headless Blender 5.2 `bmesh` script generating the widescreen viewport HUD frame (`public/assets/hud_frame.glb`) |
| `public/assets/*.glb` | Exported Blender 5.2 PBR 3D models (`astrolabe_emblem.glb`, `hud_frame.glb`, 5 `emblem_<track>.glb`, 5 `border_<track>.glb`) |
| `public/assets/featured/*.png` | Real screenshots captured from the 4 live Featured Work Vercel deployments |
| `src/main.tsx` | React root mount |
| `src/App.tsx` | View state (`'gateway' \| 'kernel' \| 'cybersec' \| 'asura' \| 'fullstack' \| 'spatial'`), `runViewTransition` navigation + `popstate`/Back + scroll/focus restore, sticky Stage 01 nav + section progress rail, unknown-hash fallback, `CardContextMenu`, `visibilitychange`, CLI modal, keyboard shortcuts |
| `src/utils/cliFs.ts` | Read-only virtual filesystem built from `portfolioData.ts` (`~`, `~/about.txt`, `~/contact.txt`, `~/achievements.log`, `~/projects/<track>/<project>.md`), path resolution, Tab completion, and `open` target resolution |
| `src/utils/cliParser.ts` | Pure command-line tokenizer (quotes, escapes, single-level pipe `\|`) and bash-like command executor (`pwd`, `ls`, `cd`, `cat`, `tree`, `grep`, `echo`, `history`, `man`, `open`, aliases) |
| `src/utils/viewTransition.ts` | `runViewTransition()` helper wrapping `flushSync` inside `document.startViewTransition` with `AbortError` suppression and reduced-motion/unsupported fallback |
| `src/utils/preloadTracks.ts` | Hover/focus preloading for lazy Stage 02 / `PortalGateway` JS chunks and `.glb` emblem prefetching |
| `src/hooks/useHudPointer.ts` | Shared passive pointer telemetry bus (`rx/ry`, `hx/hy`, `speed`, 6-slot `ripples`, `MutationObserver` `[data-flavor]` palette cache, live media/visibility gating, auto-sleep `rAF`) |
| `src/hooks/useInView.ts` | Reusable one-shot `IntersectionObserver` hook (resolves immediately under `prefers-reduced-motion: reduce`) |
| `src/hooks/useCountUp.ts` | One-shot `ease-out-expo` counter hook for computed archive stats |
| `src/utils/links.ts` | `isPlaceholderHref()` helper for disabled "Coming soon" link states |
| `src/data/portfolioData.ts` | Ground-truth profile, `getPortfolioCounts()`, `ASURA_SYSTEM_NODES`, `ASURA_CITADEL_RELATION`, `PORTFOLIO_TODOS`, affiliations, mission logs, 5-track metadata, and 24 single-project units |
| `src/index.css` | Theme CSS variables (`[data-flavor='...']`), unified type/spacing/border/glow tokens, `.hud-surface-chamfer`, `.hud-backdrop::before` drift, `.reveal`, astrolabe/deck/CLI/context-menu keyframes, and `prefers-reduced-motion` overrides |
| `src/components/SplashCover.tsx` | Minimalist Mecha-HUD Splash (`#splash`) with staggered intro, computed telemetry pills (`tabular-nums`), `IntersectionObserver`-gated Scroll Craft `rAF`, and conditional `will-change-transform` |
| `src/components/HeroBento.tsx` | Stage 01 Operator Dossier, role positioning, 3-col info grid with `useCountUp` stats, one-click copy Phone/Email, primary actions (`Resume`, `GitHub`, `LinkedIn`), and Community & Leadership |
| `src/components/PortalGateway.tsx` | Stage 01 5-card semicircular project deck, scroll-linked `--deck-progress` fan-out & SVG draw, `pointer: fine` `±4deg` tilt & edge spotlight, shared `active-track-emblem` View Transition + hover/focus chunk preloading, right-click/`Shift+F10`/long-press `CardContextMenu`, and keyboard shortcuts (`1–5`, arrows, `Enter`/`Space`) |
| `src/components/PortalCardArt.tsx` | Hard-surface anime-mecha SVG emblems (no wings): stepped bezel, rail clamps, servo locks, split-ring astrolabe, and center sigils |
| `src/components/AffiliationsAndLogs.tsx` | Stage 01 Verified Milestones & Mission Logs grid with `60ms` staggered `.reveal` |
| `src/components/TopHudBar.tsx` | Scroll-revealed fixed frosted-glass Stage 02 HUD bar (`bg-[#050811]/45 backdrop-blur-xl`) with `[ ← OPERATOR & DECK ]`, `>_ CLI` trigger, and 5-tab quick-switcher with sliding `.tab-underline` |
| `src/components/FeaturedWork.tsx` | Stage 01 `Featured Work / Selected Projects` 2x2 grid with live app screenshots, Problem, What I built, Result, and `Live demo` + `Source` links |
| `src/components/DeckCard3D.tsx` | Unified lazy-loaded Three.js `GLTFLoader` card renderer combining `border_<track>.glb` and `emblem_<track>.glb` in a single WebGL context per card |
| `src/components/HudViewportFrame.tsx` | Lazy-loaded Three.js `GLTFLoader` cockpit HUD frame (`hud_frame.glb`, `FRAME_FIT_SCALE = 1.11`, DPR `1.5`, idle render skip) driving 3D `TB_Tick_*`/`LR_Tick_*` Gaussian waveforms + `5.0s` lock-on/ripple |
| `src/components/HudRulerWaveform.tsx` | DPR-capped (`1.5`) Canvas2D overlay rendering the embedded bottom-rim velocity bar (`height * 0.982`) synced to `useHudPointer` |
| `src/components/AegisHexShieldRipple.tsx` | DPR-capped (`1.5`) Canvas2D backdrop (`z-[1]`, `alwaysShowHexBackdrop = false`, `HEX_TRACK_TINT_MIX = 0`) rendering beveled Citadel armor hex tiles with squared-distance & LOD culling |
| `src/components/LogoWatermark3D.tsx` | Lazy-loaded Three.js `GLTFLoader` Stage 02 background watermark rendering the active track's `.glb` emblem with scroll-revolving outer/inner/core 3D layer groups |
| `src/components/MissionControlOverlay.tsx` | MacBook-style 4-side Mission Control overview triggered by `450ms` background long-press on Stage 01 (with `getPortfolioCounts()` telemetry) |
| `src/components/Astrolabe3D.tsx` | Lazy-loaded Three.js `GLTFLoader` renderer for `astrolabe_emblem.glb` with Scroll Craft group counter-rotation and `pointer: fine` tilt |
| `src/components/DeckEmblem3D.tsx` | Lazy-loaded Three.js `GLTFLoader` renderer for the 5 track `.glb` emblems (`IntersectionObserver`-paused, scroll Z-rotation, `pointer: fine` tilt) |
| `src/components/TrackSplashHero.tsx` | Stage 02 asymmetric 2-column track landing hero with Blender 3D emblem, `rAF` Scroll Craft, and `#track-units` scroll CTA |
| `src/components/ProjectCard.tsx` | Tactical unit card with `useInView` `.reveal` (`70ms` stagger), optional chamfered media slot (`project.media`), pointer spotlight, `1px` corner reticles, `.status-pulse`, `+N` truncated tags, `500ms` long-press launch + `LongPressRing`, and `CardContextMenu` support |
| `src/components/CardContextMenu.tsx` | Portal HUD context menu (`140ms` open / `90ms` interruptible close) showing computed track/project stats and quick actions (`[ Open track ]`, `[ Copy link ]`, `[ View in CLI ]`, `[ Open repo ]`) |
| `src/components/AsuraSystemView.tsx` | Stage 02 `#asura` inline-SVG 4-node topology (`ASURA-01..04`), data-flow packets, keyboard/hover inspection panel, 2x2 subsystem cards, and Citadel Suite relationship block |
| `src/components/LongPressRing.tsx` | Portal HUD progress ring (`500ms` card / `450ms` background, `transform`/`opacity`-only, cancellable) |
| `src/components/TerminalCli.tsx` | Interactive Linux-style bash CLI overlay (`220ms`/`130ms` interruptible open/close, single scrolling session with inline last-line prompt, instant output, `Tab` completion, `Ctrl+C`/`L`/`U`, persisted session history, mobile `dvh` layout) |
| `src/components/FooterComms.tsx` | Footer comms terminal with direct contact & profile links |

---

## 4. Theme System & Animation Rules
- **Base Surfaces:** Landing Canvas `#04070D`, Workspace Canvas `#050811`, Cards `rgba(11, 17, 32, 0.92)`, Borders `#1E3A5F`, Primary Text `#F0F9FF`.
- **Track Accents (`data-flavor` attribute on `<html>`):**
  - `kernel`: Astral Violet (`#818CF8`) + Ice Cyan (`#38BDF8`)
  - `cybersec`: Neon Emerald (`#10B981`) + Ice Cyan (`#38BDF8`)
  - `asura`: Crimson Rose (`#F43F5E`) + Ice Cyan (`#38BDF8`)
  - `fullstack`: Electric Cyan (`#06B6D4`) + Sky Blue (`#0EA5E9`)
  - `spatial`: Luminous Teal (`#2DD4BF`) + Ice Cyan (`#38BDF8`)
- **Animation System & Budget (`prefers-reduced-motion` respected):**
  - **Shared Tokens (`src/index.css`):** `--ease-out-expo`, `--ease-spring`, `--dur-card: 200ms`, `--dur-hover: 230ms`, `--dur-switch: 250ms`, `--dur-boot: 280ms`.
  - **Splash Cover (`#splash`):** Staggered intro (`80ms`/`150ms`/`230ms` text, `360ms` reticle, `440ms` emblem spin-in) + damped `rAF` Scroll Craft paused off-screen via `IntersectionObserver` + conditional `will-change-transform` only while `0 < progress < 1` + `150ms`-eased `scaleX()` progress hairline.
  - **Scroll Reveals (`useInView`):** `280ms` `--ease-out-expo` fade + `12px` rise (`.reveal` / `.is-visible`), `60ms` stagger on Operator Dossier & Mission Logs.
  - **Gateway Deck:** `45ms` staggered fan-out (`--ease-spring`) + `680ms` SVG `stroke-dashoffset` orbital draw; `230ms` hover straighten (`rotate(0deg) translateY(-20px) scale(1.055)`) + `38px` accent glow + sibling dim (`0.55`) + `340ms` light-sweep sheen + lerped `±4deg` pointer tilt (`pointer: fine` only).
  - **Stage 02 View Transitions & Workspace:** `document.startViewTransition` + `flushSync`: Deck ↔ Track shared `active-track-emblem` morph (`280ms` `--ease-out-expo`), Track → Track directional `250ms` `vt-track-next`/`vt-track-prev` slide with pinned `top-hud-bar` + sliding `.tab-underline`; `200ms` workspace card hover (`scale(1.015)`), `70ms` `ProjectCard` stagger, `2.4s` `.status-pulse` (`ACTIVE`/`FINALIST`), `160ms` `.tag-chip` lift, `200ms` link icon nudge.
  - **CLI & Overlay Transitions (interruptible, faster exits):** CLI `220ms` open / `130ms` close (instant output, no typewriter), Context Menu `140ms` open / `90ms` close, Mission Control `380ms` open / `190ms` close; `220ms` `.copy-pop`, `180ms` `.magnetic-btn`; `28s linear infinite` `.hud-backdrop::before` drift paused when `data-tab-hidden="true"`.
  - **Reduced Motion:** `useInView` resolves immediately, `runViewTransition` switches synchronously (`::view-transition-*` animations off), keyframe loops (`splash-emblem-in`, `hud-backdrop::before`, `status-pulse`) disable to `animation-name: none`, and pointer tilt is off.

---

## 5. 5-Track Project Inventory (24 Units Total — 1 Project Per Pane)
1. **`#kernel` (`PROTOCOL 01 // KERNEL & RESEARCH` — 5 Units):** SRFP 2027 eBPF Container Telemetry & Containment; Spectral-Aegis (6G ISAC — `spec-aegis-6g.vercel.app`); Dual-Engine Library (`dual-engine-library.vercel.app`, Role `p4`); Toll Plaza Management System (Pure-C); SiliconTree COA & Hardware Security Simulator (`silicontree.vercel.app`).
2. **`#cybersec` (`PROTOCOL 02 // CYBERSEC & OPS` — 5 Units):** Asura & Citadel Suite (`Citadel_CLI`, `Citadel Relay`, `Citadel-drivelink`); Autonomous AI Security Engine (AASE — `specter-aegis.vercel.app`); Project Vero (`prana-v1-tau.vercel.app`); Wraith Anti-Piracy Engine (`wraith-dap.vercel.app`); SecretVault / AXION (`silicon-rush.vercel.app`).
3. **`#asura` (`PROTOCOL 03 // ASURA SYSTEMS` — 4 Subsystems):** `ASURA-01` Core Orchestrator (`IN PROGRESS`); `ASURA-02` Chaos Recon Subsystem (`IN PROGRESS`); `ASURA-03` Citadel Defense Matrix (`BUILT`, linked to `Citadel_CLI`, `Citadel Relay`, `Citadel-drivelink`); `ASURA-04` Neural HUD & Telemetry Bus (`BUILT`).
4. **`#fullstack` (`PROTOCOL 04 // FULL-STACK DEV` — 6 Units):** Campus Marketplace (`gdg1-campus-marketplace.vercel.app`); ClimaFlow (`climaflow-live.vercel.app`); Dayflow HRMS (`oodo-hrms.vercel.app`); Meet Debate Stage (Chrome MV3); S.A.G.E. (`heusk-sage.vercel.app`); The Spare Parts Desk / Navora (`navora-taupe.vercel.app`).
5. **`#spatial` (`PROTOCOL 05 // 3D & SIMULATION` — 4 Units):** 3D Campus Navigation & Floor-Plan Pipeline; Mecha Roster & Hard-Surface Concept Pipeline; Interactive 3D Bookshelf & Spatial HUD; VoltVigil Digital Twin Simulator (`voltvigil.vercel.app`).

---

## 6. Pending / Placeholder Links & `PORTFOLIO_TODOS`
Tracked in `PORTFOLIO_TODOS` inside `src/data/portfolioData.ts`:
- `PROFILE.resumeUrl` (`#resume-slot` — renders as disabled `COMING SOON`)
- `Citadel-drivelink` (`https://drive.google.com/` — renders as disabled `DRIVE LINK // COMING SOON` / `SOON`)
- Confirm true `ASURA-01..04` subsystem statuses (`BUILT` / `IN PROGRESS` / `PLANNED`), module links, and `ASURA_CITADEL_RELATION` wording
- Optional live/demo URLs or `project.media` screenshots/muted loops for units currently linking only to GitHub
