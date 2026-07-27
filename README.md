# Ramfluence Technologies — Website

Cinematic, 3D, enterprise-grade marketing site for **Ramfluence Technologies** — a
full-service **digital agency / digital-transformation partner**: Website Development,
App Development, UI/UX Design, Branding, Digital Marketing and AI &amp; Automation
(incl. the WhatsApp Business API), plus its own product **Ashaeiynn**.

**V2** expands the site into a ~21-section experience: hero → services → featured work →
case studies → industries → tech stack → process → why-us → dashboard → global map →
pricing → developers → testimonials → awards → team → blog → FAQ → careers → contact.

**V3** adds the cinematic layer: a **Digital Solutions** floating-panel section, an
**Interactive Showcase** (CSS-3D MacBook + iPhone + tablet, website auto-scrolling inside),
a **Client Success** counter band, a 9-step process — and **dedicated service pages**
(`service.html#<slug>`, data-driven, one per service: hero, features, tech, work, pricing, FAQ).

> This is a **separate** site from `../ram-fluence` (the RAM FLUENCE *agency* one-pager).
> Different brand positioning, different information architecture.

## Stack

Self-contained static site — **no build step**. Everything loads via CDN so it runs and
verifies locally instantly.

- **Three.js r128** — cinematic 3D Earth (custom day/night + fresnel GLSL shader, clouds,
  atmospheric halo, starfield, great-circle data arcs, traveling WhatsApp message bubbles,
  pulsing city nodes, mouse parallax + intro camera zoom)
- **GSAP + ScrollTrigger** — reveals, magnetic buttons, counters, camera zoom
- **Lenis** — smooth scroll
- Fonts: **Sora** (display) + **Space Grotesk** (UI)

Earth textures are streamed from the three.js r128 examples on jsDelivr (CORS-enabled).

## Run

```
# from /Users/riteshsoni/Downloads
python3 -m http.server 4319 --bind 127.0.0.1 --directory ramfluence-technologies
# → http://localhost:4319
```

Or use the Claude Code preview: launch config **`ramfluence-tech`** (port **4319**) in
`../.claude/launch.json`. (The `ramfluence` config on 4318 is the *other* site.)

## Structure

```
ramfluence-technologies/
├── index.html        # markup: boot loader · glass nav + mega menu · hero · marquee strip
├── css/style.css     # full design system (space-dark, glassmorphism, gradients)
└── js/main.js        # boot sequence · cursor · magnetics · Lenis · reveals · Three.js globe
```

## Status — full site complete ✅

- **Boot sequence** — AI-OS init log + progress bar → camera zooms into the Earth
- **Glass navigation** — animated underlines, Products **mega-menu**, **mobile sheet**
  (burger → X, Escape/click to close, scroll-lock)
- **3D Earth hero** — realistic day/night globe, clouds, atmosphere, data arcs, WhatsApp
  message bubbles, orbiting glass stat chips, custom cursor, magnetic CTAs, animated counters
- **Services showcase** — five alternating scenes, each with a bespoke animated visual:
  Website Development (browser mockup), App Development (phone home-screen), Digital
  Marketing (floating reels), WhatsApp Business API (live chat), Ashaeiynn (sacred mandala)
- **Dashboard preview** — laptop frame with KPIs, a drawn area chart, live WhatsApp feed
- **Pricing** — monthly/annual toggle (animated thumb + price swap), three glass tiers (INR)
- **Developers** — tabbed code panel (cURL / Node / Python) with syntax highlighting + copy
- **Testimonials** — dual auto-scrolling marquees of glass quote cards
- **Contact CTA** + cinematic **footer** (newsletter, four link columns, socials)
- Responsive (desktop → mobile), reduced-motion aware, keyboard-focusable
- The fixed 3D globe **fades out + pauses** past the hero (readability + GPU)

## Ideas for future passes

- Real backend for the newsletter / demo booking (currently front-end only)
- An interactive dot-globe world map in the Contact section
- Per-product deep-dive pages, a blog, and a real docs site
- Wire the CTAs to actual sign-up / Calendly links

## Notes

- Automated/background browser tabs freeze CSS/GSAP transitions when not foregrounded, so
  screenshots may catch counters or the mobile sheet mid-animation — real users are unaffected.
