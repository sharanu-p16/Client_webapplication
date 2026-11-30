# PROJECT_SPEC.md — Photography & Cinematography Studio Web App

## 1. Project Overview
Build a modern, interactive portfolio and client-booking web application for a freelance Photography & Cinematography studio.
- **Visual Inspiration:** Dark, editorial, cinema-grade studio feel inspired by `lusion.co` (smooth scroll choreography, sleek hover micro-interactions, custom desktop cursor, bold typography), while staying lightweight, fast, and responsive across laptops and phones.
- **Workflow Rule:** Build strictly ONE checkpoint at a time. Do NOT initialize Git or push to GitHub unless explicitly requested.

## 2. Tech Stack
- **Framework:** React (Vite)
- **Styling:** Tailwind CSS
- **Animations & Motion:** Framer Motion + Lenis (smooth scrolling)
- **Icons:** Lucide React
- **Backend:** None required (client-side booking form structured to connect easily to Web3Forms or Formspree later)

## 3. Strict Architecture Rule (Easy Client Media Swap Later)
The site will be built with sample photography and video placeholders first, then swapped with real client files later via a single prompt.
- Store ALL studio text, branding, services, contact links, and testimonials in a single file: `src/data/siteConfig.js`.
- Store ALL portfolio items (title, category, media type, image/video URL, poster thumbnail, year, client name) in a single file: `src/data/portfolio.js`.
- Create an empty `public/media/` folder ready for future local photos and videos.
- For initial sample media, use reliable, high-resolution cinema/photography sample URLs (e.g., Unsplash photography URLs and a clean sample MP4/poster fallback) so every card and hero section looks polished immediately with zero broken images.

## 4. Visual Design System
- **Background:** Deep matte obsidian (`#08080A`) and elevated charcoal cards (`#121216`)
- **Primary Text:** Warm off-white (`#F5F5F2`) and muted slate (`#9A9AA6`)
- **Accent Color:** Subtle cinema amber/gold (`#E5A93C`)
- **Typography:** Editorial display font for large headings (e.g., Syne or Playfair Display) paired with a clean geometric sans-serif for UI/body (e.g., Inter or Plus Jakarta Sans)
- **Lusion-Inspired Polish:**
  - Subtle animated film-grain texture overlay
  - Custom smooth-following cursor dot/ring on desktop (auto-disabled on touch devices)
  - Magnetic hover states on primary CTA buttons
  - Smooth staggered text and image reveals on scroll

## 5. Build Checkpoints (Execute Strictly in Order)

### Checkpoint 1: Setup, Navigation & Cinematic Hero
- Scaffold the Vite + React + Tailwind + Framer Motion project inside the current folder.
- Create `src/data/siteConfig.js`, `src/data/portfolio.js`, and `public/media/`.
- Build a minimal sticky glassmorphic Navbar (Studio Logo placeholder, links to Work, Services, About, Book a Shoot).
- Build a full-screen Cinematic Hero section with:
  - Auto-playing muted background sample video loop (with a crisp high-res fallback poster image) and dark gradient vignette.
  - Bold studio headline and short tagline.
  - Two buttons: **"Play Showreel"** (opens a clean full-screen video modal) and **"Book a Shoot"** (scrolls smoothly to the booking section).
  - Custom desktop cursor effect.

### Checkpoint 2: Interactive Portfolio Grid & Lightbox Viewer
- Build a filterable portfolio showcase pulling strictly from `src/data/portfolio.js`.
- Category tabs: `All`, `Cinematography`, `Weddings`, `Commercial`, `Portraits` with smooth animated layout transitions.
- Cards display subtle hover zoom, category badge, and play icon overlay for video items.
- Clicking any item opens a full-screen Lightbox modal with next/previous navigation, keyboard Escape/Arrow support, and video playback for cinematography items.

### Checkpoint 3: Services, Process & About Section
- **Services Grid:** 3–4 sleek dark cards (e.g., Wedding Films, Commercial Shoots, Event Photography, Portrait Sessions) listing deliverables and starting price placeholders.
- **4-Step Client Process:** Discovery -> Shoot Day -> Post-Production -> Final Delivery.
- **About & Testimonials:** Brief studio story, camera/gear vibe highlights, and 3 sample client testimonial cards.

### Checkpoint 4: Interactive Booking & Quote Estimator Web App
- Build a functional booking section that acts as an interactive inquiry web app:
  - Shoot type selector (Wedding, Commercial, Event, Portrait, Music Video)
  - Package / add-on toggles (Drone Coverage, Same-Day Edit, Extra Reel) that dynamically calculate an **Estimated Price Range** live on screen.
  - Form inputs: Name, Email, Phone/WhatsApp, Event Date picker, Location, Project Notes.
  - Client-side validation + clean submission state (ready for Web3Forms API key in `siteConfig.js`, with a working demo success confirmation message until the key is added).

### Checkpoint 5: Motion Choreography, Mobile Polish & Performance Audit
- Add Lenis smooth scrolling across the site.
- Refine scroll-triggered reveal animations so they feel fluid and never janky.
- Ensure full responsiveness across mobile, tablet, and desktop (disable heavy effects/custom cursor on mobile).
- Verify zero console errors, zero broken sample images, and clean footer with social links.