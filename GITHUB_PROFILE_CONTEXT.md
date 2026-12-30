# GITHUB PROFILE REWORK CONTEXT // `BlueSilverEmperor`

## 1. Overview & Repository
- **Profile URL:** https://github.com/BlueSilverEmperor
- **Special Profile Repository:** https://github.com/BlueSilverEmperor/BlueSilverEmperor (branch `main`, latest commit `c14ac9d`)
- **Purpose:** Cyber-Celestial / Anime-Tactical HUD GitHub Profile `README.md` matching the portfolio's aesthetic and ground-truth data from `src/data/portfolioData.ts`.
- **Auth:** `gh` CLI is authenticated as `BlueSilverEmperor` (`repo`, `workflow`, `read:org`, `gist` scopes).

---

## 2. File Structure (`BlueSilverEmperor/BlueSilverEmperor`)
| Path | Responsibility |
|---|---|
| `README.md` | Profile header (`readme-typing-svg`), social badges (`LINKEDIN`, `EMAIL`, `GITHUB`), `// 01 OPERATOR DOSSIER`, `// 02 PROTOCOL DECK — SELECTED UNITS`, `// 03 CORE ARSENAL`, and `// 04 TELEMETRY` |
| `assets/stats.svg` | Local dark-HUD SVG card (`420×175`) displaying live GitHub API stats (`28` public repos, `26` original non-fork repos, primary stacks, `NMIT BENGALURU (2029)`) |
| `assets/langs.svg` | Local dark-HUD SVG card (`420×175`) displaying language distribution across 21 tagged non-fork repos (`Python 57.1%`, `HTML 28.6%`, `C 4.8%`, `Java 4.8%`, `JavaScript 4.8%`) |

---

## 3. Design Tokens & GitHub Rendering Constraints
- **Palette (synced with `src/index.css`):**
  - Canvas `#04070D`, Card `#0B1120`, Border `#1E3A5F`, Ice Cyan `#38BDF8`, Neon Emerald `#10B981`, Astral Violet `#818CF8`, Crimson Rose `#F43F5E`, Luminous Teal `#2DD4BF`, Primary Text `#F0F9FF`, Secondary Text `#94A3B8`.
- **GitHub Markdown / Camo Constraints:**
  - External `github-readme-stats.vercel.app` endpoints were unreliable/broken on GitHub Camo — **use local committed SVGs (`./assets/stats.svg`, `./assets/langs.svg`)** instead.
  - `shields.io` badges require `label-message-color` format when using `labelColor` (e.g. `LINKEDIN-SRIDHAR%20SAHU-0B1120`); do not use `logo=linkedin` (removed from `simple-icons`).
  - GitHub strips `<script>` tags and external CSS; all visuals must be Markdown, safe HTML (`<div align="center">`, `<table>`, `<img>`), or SVG assets.

---

## 4. Verified Content & Links (Synced from `portfolioData.ts`)
- **Operator:** Sridhar Sahu (`BlueSilverEmperor`), BTech ISE @ NMIT Bengaluru (Expected 2029)
- **Community:** GDG NMIT · OSCode NMIT · DataWiz Club
- **Selected Units Table:**
  - `Spectral-Aegis (6G ISAC)` — `https://spec-aegis-6g.vercel.app` · `https://github.com/BlueSilverEmperor/spec-aegis-6g`
  - `Dual-Engine Library` (Role: `p4`) — `https://dual-engine-library.vercel.app` · `https://github.com/BlueSilverEmperor/dual-engine-library`
  - `Autonomous AI Security Engine (AASE)` — `https://specter-aegis.vercel.app` · `https://github.com/BlueSilverEmperor/specter-aegis`
  - `Dayflow HRMS` (Odoo × NMIT) — `https://oodo-hrms.vercel.app` · `https://github.com/BlueSilverEmperor/oodo`
  - `VoltVigil Digital Twin` — `https://voltvigil.vercel.app` · `https://github.com/BlueSilverEmperor/VoltVigil`

---

## 5. Pending / Future Enhancements
- **UI-Only Settings (requires GitHub Web UI):**
  1. Pin top 6 repositories (`spec-aegis-6g`, `specter-aegis`, `dual-engine-library`, `VoltVigil`, `oodo`, `portfolio`).
  2. Set profile bio, location (`Bengaluru, India`), and live portfolio URL via **Edit profile**.
- **Optional Automation:** Add a scheduled GitHub Action (`.github/workflows/update-stats.yml`) using `GITHUB_TOKEN` to regenerate `assets/stats.svg` and `assets/langs.svg` daily, plus a contribution-snake SVG (`Platane/snk`).
