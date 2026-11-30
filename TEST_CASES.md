# Test Cases & Verification Record (`Client_webapplication`)

This document records the automated lint, static analysis, production build, media-asset, and code-verified functional checks completed for **Arun Films — Studio Portfolio & Client Booking**.

> **Verification Scope Note:** `package.json` uses **Oxlint** and **Vite** for verification (no automated Vitest/Jest/Playwright test runner is configured in this repository). Items in **Section 1** were directly executed via CLI (`exit code 0`), and items in **Section 2** were verified by inspecting component code, layout styles, and compiled CSS/asset outputs.

---

## 1. Executed Build, Lint & Asset Checks

| ID | Check | Command / Target | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Project-wide ESLint/Oxlint pass | `npm run lint` (`oxlint`) | Checked 30 files with 104 rules (`0 warnings, 0 errors`, exit code `0`) | Passed |
| **TC-02** | Undefined JSX component check | `npx oxlint -D react/jsx-no-undef src` | Checked 29 files in `src/` with 104 rules (`0 warnings, 0 errors`, exit code `0`) | Passed |
| **TC-03** | Production bundle compilation | `npm run build` (`vite build`) | Transformed 2,576 modules into `dist/` (`✓ built in 3.62s`, exit code `0`); verified `clip-path:polygon(0% 0,100% 0%,100% 100%,0 100%)` CSS emission | Passed |
| **TC-04** | Local media file resolution | All `/media/*` paths in `siteConfig.js`, `portfolio.js`, `Hero.jsx`, `TiltedGridHero.jsx` | All 23 referenced `.jpeg` and `.mp4` files resolve in `public/media/` (`max size: 7.68 MB`) | Passed |
| **TC-05** | Repository cleanliness & initial push | `git status`, `.gitignore`, `git push -u origin main` (`f52c67a`) | Verified `node_modules/`, `dist/`, and `.vercel/` are excluded; clean initial push (`67` files) to `sharanu-p16/Client_webapplication` (`main`) | Passed |

---

## 2. Verified Feature & Responsive Behavior Matrix

| ID | Feature / Area | Files Verified | Verified Logic & Constraints |
| :--- | :--- | :--- | :--- |
| **TC-06** | 3D Orbital Hero image filtering & spacing | [Hero.jsx](src/components/Hero.jsx), [TiltedGridHero.jsx](src/components/ui/TiltedGridHero.jsx) | Excludes video files (`.mp4`/`.mov`/`.webm`) and empty URLs from hero tiles; enforces `>= 4` still fallback; sets `CAMERA = 2.4`, `curve = 58` (clamped `5–75`), `gap = 18`, `tileHeight = 25`, `aspectRatio = 16 / 9`, `transformStyle: "preserve-3d"`, `willChange: "transform"`, and hover pause (`animation-play-state: paused`). |
| **TC-07** | Hero clearance & Showreel/Booking CTAs | [Hero.jsx](src/components/Hero.jsx), [App.jsx](src/App.jsx) | Top spacing clears the fixed navbar (`pt-24`); **Play Showreel** invokes `onOpenReel` (`ReelWaveModal`) and **Book a Shoot** scrolls to `#booking`; tile click opens `LightboxModal`. |
| **TC-08** | Portfolio category filtering & routing | [PortfolioGrid.jsx](src/components/PortfolioGrid.jsx), [portfolio.js](src/data/portfolio.js) | Filters by `All Works`, `Cinematography`, `Weddings`, `Commercial`, and `Portraits`; routes video items (`videoUrl`, `type: "video"`, `isVideo`, or `mediaType: "video"`) to `ReelWaveModal` and stills to `LightboxModal`. |
| **TC-09** | Full-viewport Reel playback & Instagram parsing | [ReelWaveModal.jsx](src/components/ReelWaveModal.jsx) | Supports both `16/9` horizontal and `9/16` vertical playback ratios, Instagram `reel`/`p` URL extraction, Escape/backdrop handling, and fine-pointer cursor capability checks. |
| **TC-10** | Dual-frame mobile & desktop scroll parallax | [ParallaxCinemaBreak.jsx](src/components/ParallaxCinemaBreak.jsx) | Dedicated `introRef` (director/couple frame) and `containerRef` (mountain `"ARUN FILMS"` frame); `< lg` uses Framer Motion `useScroll({ offset: ["start end", "end start"] })` + `useTransform(..., ["-28%", "28%"])` on `-top-[30%] h-[160%]` `<motion.img>`; `lg:` preserves fixed clip-path shutters (`["-10%", "10%"]`). |
| **TC-11** | Sticky curtain-reveal Footer & overflow safety | [index.css](src/index.css), [index.html](index.html), [App.jsx](src/App.jsx), [Footer.jsx](src/components/Footer.jsx) | `html`, `body`, `#root`, and root wrapper use `overflow-x: clip` (no `overflow: hidden` ancestor breaking `sticky`); `<main>` curtain wraps page content in `relative z-10 bg-[#faf8f1] shadow-[0_16px_40px_rgba(0,0,0,0.18)]`; `Footer` uses `sticky bottom-0 z-0`, 2-column `Navigation` + `Connect` mobile grid, `pointer-events-auto` links/buttons, and compact `< lg` layout fitting under `501px` height viewports. |
| **TC-12** | Lenis smooth scrolling device gating | [App.jsx](src/App.jsx) | Lenis (`duration: 1.2`, `smoothWheel: true`) mounts only when `window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 1024`, keeping native touch scroll active on mobile and tablet. |
| **TC-13** | Booking form validation & WhatsApp dispatch | [BookingSection.jsx](src/components/BookingSection.jsx), [siteConfig.js](src/data/siteConfig.js) | Requires `name` plus `email` or `phone`; supports Web3Forms submission when `web3formsAccessKey` is set (demo confirmation fallback when blank); formats direct pre-filled WhatsApp inquiries via `wa.me/916360329031`. |

---

## 3. Re-Running Checks & Visual QA Checklist

### Commands

```bash
npm run lint
npx oxlint -D react/jsx-no-undef src
npm run build
```

### Recommended Visual QA Sweep

- [ ] **Desktop (`1280px+`):** Verify 3D Hero strip orbits smoothly, pauses cleanly on hover, fixed shutters lock inside both `ParallaxCinemaBreak` frames, and `Footer` reveals smoothly behind `<main>`.
- [ ] **Tablet (`768px–1023px`):** Confirm grid columns, parallax `-28%..28%` image glide, and sticky footer reveal without horizontal scrollbar wobble.
- [ ] **Mobile (`375px–430px` / `400x501`):** Confirm native touch scroll momentum, both parallax frames gliding behind `"ARUN FILMS"`, compact footer (`Navigation` + `Connect` side-by-side) fitting below navbar without clipping, and clickable footer Email / Phone / Instagram / WhatsApp links.
