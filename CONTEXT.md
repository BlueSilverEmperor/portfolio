# PROJECT CONTEXT // SRIDHAR SAHU (`BlueSilverEmperor`) PORTFOLIO

## 1. Overview
A production-ready **Operator-First 5-Card Hard-Surface Command Deck Portfolio** built with **Vite 5 + React 18 + TypeScript + Tailwind CSS 3**, styled in a **Luminous Cyber-Celestial / Anime-Tactical HUD** aesthetic.

- **Stage 01 (`/` — Splash Cover + Operator Dossier + 5-Card Semicircular Project Deck + Mission Logs):**
  - **Top Splash (`#splash`):** Minimalist Mecha-HUD Splash featuring staggered intro reveals (`.splash-handle-in`, `.splash-title-in`, `.splash-cta-in`, `.splash-emblem-in`, `.splash-reticle-in`) and **Scroll Craft** (damped `requestAnimationFrame` spring-lerp interpolation paused off-screen via `IntersectionObserver`, counter-rotating iris astrolabe rings, expanding visor corner reticles, layered parallax for `// BLUESILVEREMPEROR` + `SRIDHAR SAHU`, `[ ENTER ] ↓` smooth-scroll button + keyboard **`Enter`** shortcut, and a `scaleX()` gradient scroll-progress hairline).
  - **4-Side Mission Control Overview (`MissionControlOverlay`):** Long-pressing (`450ms`) on empty Stage 01 background smoothly minimises the landing page (`scale(0.42)` with `--ease-macos`) in the center and slides in 4 HUD Space panels from Top, Left, Right, and Bottom (`Escape` or click center to restore).
  - **Operator Dossier (`#operator`):** Displays Sridhar Sahu's NMIT education (`2029`), one-click copy comms (`8088053103`, `sridharsahu.nov07@gmail.com`) with `.copy-pop` feedback, GitHub/LinkedIn/Resume links, and NMIT community leadership badges (GDG NMIT, OSCode NMIT, DataWiz Club).
  - **5-Card Semicircular Project Deck (`#project-deck`):** Fans out from center on scroll (`useInView`) above a `1px` steel-blue orbital SVG (`viewBox="0 0 1100 350"`, `stroke-dashoffset` draw-in): `-11deg`, `-5.5deg`, `0deg`, `+5.5deg`, `+11deg` on desktop (`-7deg`/`-3.5deg`/`0deg` on tablet; 2-column grid with centered `Asura Systems` `col-span-2` on mobile `< 768px`), with `±4deg` pointer tilt on `pointer: fine` devices and diagonal light-sweep sheen.
  - **Verified Milestones & Mission Logs (`#mission-logs`):** Renders all 5 verified achievements beneath the deck with staggered `.reveal` fade + `12px` rise.
- **Stage 02 (`#kernel`, `#cybersec`, `#asura`, `#fullstack`, `#spatial` — Project-Only Track Workspaces):**
  - Selecting any card triggers a dock-to-center lock-on sequence (`190ms` `.is-locked-on` / `.is-locked-out` + `220ms` `.lock-scanline-wipe`) and boots (`280ms`) into a pure project dossier rendering **only** `TopHudBar`, a compact Track Header, the single-project `ProjectCard` units for that track in a 2-column Bento Grid (`70ms` stagger), and `FooterComms`.
  - Long-pressing (`500ms`, mouse or touch) on any `ProjectCard` panel launches its live deployed Vercel URL (or repo fallback); right-click / `Shift+F10` opens `CardContextMenu` with computed stats and actions.
- **Global Tactical CLI (`TerminalCli`):**
  - Accessible anywhere via **`[ >_ CLI ]`** in the header or **`` ` ``** / **`Ctrl+K`** (`Escape` to close). Features `220ms` open / `160ms` close transitions, `18ms`/line skippable typewriter output, and a `1s` blinking caret; supports `help`, `whoami`, `ls`/`tracks`, `open <track|home>`, `projects [track]`, `logs`, `contact`, `clear`, `exit`, `Tab` autocomplete, and `ArrowUp`/`ArrowDown` history.

---

## 2. Tech Stack & Scripts
- **Framework:** React `^18.3.1`, TypeScript `^5.6.3`, Vite `^5.4.11`
- **Styling:** Tailwind CSS `^3.4.14` + CSS custom properties in [src/index.css](file:///c:/Users/sridh/Desktop/portfolio/src/index.css)
- **Icons:** `lucide-react` `^0.460.0`
- **Fonts:** `Space Grotesk` (display/headings), `Inter` (body), `JetBrains Mono` (telemetry, IDs, pills)
- **Commands:**
  - `npm run dev` — Start local Vite dev server (`http://localhost:5173/`)
  - `npm run build` — Type-check (`tsc -b`) and build production bundle (`vite build` → `dist/`)
  - `npm run preview` — Preview production build locally

---

## 3. Repository File Map
| Path | Responsibility |
|---|---|
| `ANIMATION_LOG.md` | 12-iteration animation engineering log, timings, and Playwright verification results |
| `DESIGN_LOG.md` | 17-iteration design & UI polish log, Lighthouse scores (`94/100/100/92`), and QA results |
| `index.html` | Root HTML entry, Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`), OG/Twitter meta, astrolabe SVG favicon |
| `src/main.tsx` | React root mount |
| `src/App.tsx` | View state (`'gateway' \| 'kernel' \| 'cybersec' \| 'asura' \| 'fullstack' \| 'spatial'`), sticky Stage 01 nav + section progress rail, unknown-hash fallback, `CardContextMenu`, lock-on transition, `visibilitychange`, CLI modal, keyboard shortcuts |
| `src/hooks/useInView.ts` | Reusable one-shot `IntersectionObserver` hook (resolves immediately under `prefers-reduced-motion: reduce`) |
| `src/hooks/useCountUp.ts` | One-shot `ease-out-expo` counter hook for computed archive stats |
| `src/utils/links.ts` | `isPlaceholderHref()` helper for disabled "Coming soon" link states |
| `src/data/portfolioData.ts` | Ground-truth profile, affiliations, mission logs, 5-track metadata, and 24 single-project units with live Vercel deployment URLs & exact GitHub repos |
| `src/index.css` | Theme CSS variables (`[data-flavor='...']`), unified type/spacing/border/glow tokens, `.hud-surface-chamfer`, `.hud-backdrop::before` drift, `.reveal`, astrolabe/deck/CLI/context-menu keyframes, and `prefers-reduced-motion` overrides |
| `src/components/SplashCover.tsx` | Minimalist Mecha-HUD Splash (`#splash`) with staggered intro, computed telemetry pills (`tabular-nums`), `IntersectionObserver`-gated Scroll Craft `rAF`, and conditional `will-change-transform` |
| `src/components/HeroBento.tsx` | Stage 01 Operator Dossier, role positioning, 3-col info grid with `useCountUp` stats, one-click copy Phone/Email, primary actions (`Resume`, `GitHub`, `LinkedIn`), and Community & Leadership |
| `src/components/PortalGateway.tsx` | Stage 01 5-card semicircular project deck, scroll-linked `--deck-progress` fan-out & SVG draw, `pointer: fine` `±4deg` tilt & edge spotlight, dock-to-center lock-on, right-click/`Shift+F10`/long-press `CardContextMenu`, and keyboard shortcuts (`1–5`, arrows, `Enter`/`Space`) |
| `src/components/PortalCardArt.tsx` | Hard-surface anime-mecha SVG emblems (no wings): stepped bezel, rail clamps, servo locks, split-ring astrolabe, and center sigils |
| `src/components/AffiliationsAndLogs.tsx` | Stage 01 Verified Milestones & Mission Logs grid with `60ms` staggered `.reveal` |
| `src/components/TopHudBar.tsx` | Sticky Stage 02 HUD bar with `[ ← OPERATOR & DECK ]`, `>_ CLI` trigger, and 5-tab quick-switcher with sliding `.tab-underline` |
| `src/components/ProjectCard.tsx` | Tactical unit card with `70ms` entrance stagger, pointer spotlight, `1px` corner reticles, `.status-pulse`, `+N` truncated tags, `500ms` long-press deployed-page launch, and `CardContextMenu` support |
| `src/components/CardContextMenu.tsx` | Portal HUD context menu (`140ms` open / `100ms` close) showing computed track/project stats and quick actions (`[ Open track ]`, `[ Copy link ]`, `[ View in CLI ]`, `[ Open repo ]`) |
| `src/components/MissionControlOverlay.tsx` | MacBook-style 4-side Mission Control overview triggered by `450ms` background long-press on Stage 01 |
| `src/components/TerminalCli.tsx` | Interactive Tactical CLI overlay with `220ms`/`160ms` open/close animations, `18ms`/line skippable typewriter output, `.cli-caret`, `Tab` autocomplete, and command history |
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
  - **Shared Tokens (`src/index.css`):** `--ease-out-expo`, `--ease-in-out-quart`, `--ease-spring`, `--dur-card: 200ms`, `--dur-hover: 230ms`, `--dur-switch: 250ms`, `--dur-boot: 280ms`.
  - **Splash Cover (`#splash`):** Staggered intro (`80ms`/`150ms`/`230ms` text, `360ms` reticle, `440ms` emblem spin-in) + damped `rAF` Scroll Craft paused off-screen via `IntersectionObserver` + conditional `will-change-transform` only while `0 < progress < 1` + `150ms`-eased `scaleX()` progress hairline.
  - **Scroll Reveals (`useInView`):** `280ms` `--ease-out-expo` fade + `12px` rise (`.reveal` / `.is-visible`), `60ms` stagger on Operator Dossier & Mission Logs.
  - **Gateway Deck:** `45ms` staggered fan-out (`--ease-spring`) + `680ms` SVG `stroke-dashoffset` orbital draw; `230ms` hover straighten (`rotate(0deg) translateY(-20px) scale(1.055)`) + `38px` accent glow + sibling dim (`0.55`) + `340ms` light-sweep sheen + lerped `±4deg` pointer tilt (`pointer: fine` only).
  - **Stage 02 Transition & Workspace:** `200ms` lock-on + `240ms` `.lock-scanline-wipe` + `280ms` `animate-portal-boot`; `250ms` `animate-mode-switch` + sliding `.tab-underline`; `200ms` workspace card hover (`scale(1.015)`), `70ms` `ProjectCard` stagger, `2.4s` `.status-pulse` (`ACTIVE`/`FINALIST`), `160ms` `.tag-chip` lift, `200ms` link icon nudge.
  - **CLI & Micro-Interactions:** `220ms` open / `160ms` close with scanline flicker, `18ms`/line skippable typewriter, `1s` `.cli-caret`; `220ms` `.copy-pop`, `180ms` `.magnetic-btn`; `28s linear infinite` `.hud-backdrop::before` drift paused when `data-tab-hidden="true"`.
  - **Reduced Motion:** `useInView` resolves immediately, keyframe loops (`splash-emblem-in`, `hud-backdrop::before`, `status-pulse`, `cli-caret`, `lock-scanline-wipe`) disable to `animation-name: none`, pointer tilt is off, and CLI responses render instantaneously.

---

## 5. 5-Track Project Inventory (24 Units Total — 1 Project Per Pane)
1. **`#kernel` (`PROTOCOL 01 // KERNEL & RESEARCH` — 5 Units):** SRFP 2027 eBPF Container Telemetry & Containment; Spectral-Aegis (Patent-Documented 6G ISAC — `spec-aegis-6g.vercel.app`); Dual-Engine Library (`dual-engine-library.vercel.app`, Role `p4`); Toll Plaza Management System (Pure-C); SiliconTree COA & Hardware Security Simulator (`silicontree.vercel.app`).
2. **`#cybersec` (`PROTOCOL 02 // CYBERSEC & OPS` — 5 Units):** Asura & Citadel Suite (`Citadel_CLI`, `Citadel Relay`, `Citadel-drivelink`); Autonomous AI Security Engine (AASE — `specter-aegis.vercel.app`); Project Vero (`prana-v1-tau.vercel.app`); Wraith Anti-Piracy Engine (`wraith-dap.vercel.app`); SecretVault / AXION (`silicon-rush.vercel.app`).
3. **`#asura` (`PROTOCOL 03 // ASURA SYSTEMS` — 4 Staging Slots):** `ASURA-01` Core Orchestrator; `ASURA-02` Chaos Recon Subsystem; `ASURA-03` Citadel Defense Matrix; `ASURA-04` Neural HUD & Telemetry Bus.
4. **`#fullstack` (`PROTOCOL 04 // FULL-STACK DEV` — 6 Units):** Campus Marketplace (`gdg1-campus-marketplace.vercel.app`); ClimaFlow (`climaflow-live.vercel.app`); Dayflow HRMS (`oodo-hrms.vercel.app`); Meet Debate Stage (Chrome MV3); S.A.G.E. (`heusk-sage.vercel.app`); The Spare Parts Desk / Navora (`navora-taupe.vercel.app`).
5. **`#spatial` (`PROTOCOL 05 // 3D & SIMULATION` — 4 Units):** 3D Campus Navigation & Floor-Plan Pipeline; Mecha Roster & Hard-Surface Concept Pipeline; Interactive 3D Bookshelf & Spatial HUD; VoltVigil Digital Twin Simulator (`voltvigil.vercel.app`).

---

## 6. Pending / Placeholder Links
Update these in `src/data/portfolioData.ts` when final URLs are ready:
- `PROFILE.resumeUrl` (`#resume-slot` — renders as `COMING SOON`)
- `Citadel-drivelink` (`https://drive.google.com/` — renders as `SOON` in context menu)
