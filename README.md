# Arun Films — Studio Portfolio & Client Booking (`Client_webapplication`)

An editorial photography and cinematography studio portfolio and client inquiry web application built for **Arun Films** (Hubballi–Dharwad, Karnataka), built with React, Vite, Tailwind CSS v4, Framer Motion, and Lenis.

---

## Key Features

- **3D Orbital Hero Showcase (`Hero.jsx`, `TiltedGridHero.jsx`)** — Interactive perspective-curved 3D filmstrip displaying studio stills with click-to-inspect lightbox navigation, showreel trigger, and booking scroll CTA.
- **Editorial Parallax & Scroll Choreography (`TextParallaxBand.jsx`, `ContinuousRibbonZone.jsx`, `ParallaxCinemaBreak.jsx`)** — Bidirectional marquee bands, scroll-driven ribbon framing, Framer Motion scroll parallax on mobile and tablet, and fixed clip-path shutters on desktop.
- **Filterable Portfolio, Reel Player & Lightbox (`PortfolioGrid.jsx`, `ReelWaveModal.jsx`, `LightboxModal.jsx`)** — Category filtering across `All Works`, `Cinematography`, `Weddings`, `Commercial`, and `Portraits`, routing `16/9` and `9/16` reels into a full-viewport player and still photography into a keyboard-accessible lightbox.
- **Services, Workflow & Studio Overview (`App.jsx`, `AboutSection.jsx`)** — Overview of core offerings (`Wedding Cinema`, `Commercial & Brand Films`, `Editorial Portraits`, `Event Coverage`), 4-step workflow (`Discovery`, `Direction`, `Production`, `Delivery`), and studio profile.
- **Client Booking & Direct WhatsApp Inquiry (`BookingSection.jsx`)** — Shoot type selector (`Wedding`, `Commercial`, `Editorial`, `Event`, `Portrait`), client-side form validation, optional Web3Forms backend submission, and direct pre-filled WhatsApp inquiry dispatch.
- **Sticky Curtain-Reveal Footer (`Footer.jsx`)** — Viewport-adaptive `sticky bottom-0` espresso footer revealed beneath the warm parchment (`#faf8f1`) page curtain across mobile, tablet, and desktop.

---

## Tech Stack

- **Framework:** React 19 + Vite 8 (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`, `autoprefixer`)
- **Motion & Smooth Scrolling:** Framer Motion + Lenis (fine-pointer desktop viewports)
- **Icons:** Lucide React
- **Linting:** Oxlint

---

## Project Structure

```text
├── public/
│   └── media/                  # Local images & MP4 reels referenced by the app
├── src/
│   ├── components/
│   │   ├── ui/                 # Reusable UI & motion primitives (TiltedGridHero, Magnetic, FillButton, etc.)
│   │   ├── Navbar.jsx          # Fixed top bar & full-width editorial menu drawer
│   │   ├── Hero.jsx            # Above-the-fold studio intro + 3D orbital strip
│   │   ├── TextParallaxBand.jsx
│   │   ├── PortfolioGrid.jsx   # Category-filtered works grid
│   │   ├── ReelWaveModal.jsx   # Full-viewport video reel player (16:9 & 9:16)
│   │   ├── LightboxModal.jsx   # Full-screen still photo viewer
│   │   ├── ContinuousRibbonZone.jsx
│   │   ├── ScrollRibbonStatement.jsx
│   │   ├── AboutSection.jsx
│   │   ├── ParallaxCinemaBreak.jsx
│   │   ├── BookingSection.jsx  # Client inquiry form & WhatsApp quick-send
│   │   ├── Footer.jsx          # Sticky curtain-reveal footer
│   │   └── ErrorBoundary.jsx
│   ├── data/
│   │   ├── siteConfig.js       # Studio details, copy, navigation, services, booking config
│   │   └── portfolio.js        # Portfolio items, categories, hero stills & reel metadata
│   ├── utils/
│   │   └── scrollToSection.js  # Lenis / native anchor scroll helper
│   ├── App.jsx                 # Page assembly & modal state coordination
│   ├── index.css               # Theme tokens, typography utilities & parchment styling
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## Local Development

### Prerequisites

- Node.js (LTS recommended) and `npm`

### Install & Run

```bash
# 1. Clone the repository
git clone https://github.com/sharanu-p16/Client_webapplication.git
cd Client_webapplication

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite local development server |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Serves the built `dist/` output locally for inspection |
| `npm run lint` | Runs `oxlint` static checks across source files |

---

## Content & Configuration

- **Studio text, services, social links & contact info:** Edit `src/data/siteConfig.js`.
- **Web3Forms integration:** Set `booking.web3formsAccessKey` inside `src/data/siteConfig.js` to enable live email form delivery (`https://api.web3forms.com/submit`). When unset, submissions show a client-side confirmation state while direct WhatsApp inquiries work out of the box.
- **Portfolio photos & reels:** Add assets under `public/media/` and register or update entries in `src/data/portfolio.js`.
