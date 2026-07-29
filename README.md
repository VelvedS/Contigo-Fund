# Handoff: Contigo Fund — Homepage (3 design directions)

## Overview
Three complete, high-fidelity homepage designs for **Contigo Fund**, a participatory philanthropy and mobilizing fund building long-term LGBTQ+ / Latinx community power across Central Florida. The package also includes a self-contained comparison of four full-screen site-entry animations. All directions share the same content architecture, brand palette, and photography; each expresses a different visual metaphor:

| Page | Direction | Metaphor |
|---|---|---|
| `home-1.html` | **Raíces** | A root system — an animated vine grows down the page from seed (hero) to canopy (footer) |
| `home-2.html` | **Mural** | A painted community wall — brush-masked photos, paint dabs, a chalk line connecting passages |
| `home-3.html` | **Hilos** | A woven arpillera / quilt — photo patches stitched to a loom, joined by a golden thread |

`index.html` is a simple chooser page linking to all three — it makes the repo deploy cleanly to Vercel with a sensible root URL.

## Entry animations — four-concept review
`contigo-entry-animations-v3.html` compares four polished entry moments in one portable file:

- **Raíces** — oversized abstract growth rings sweep into a bold woodgrain composition, then open into the official logo. No literal tree, photography, slogan, or illustrative symbols.
- **Juntos** — thick color bands weave into a shared textile, then open into the Contigo mark.
- **Amanecer** — a layered sun erupts through color fields before flooding the page with warm light.
- **Mosaico** — six color plates and three slices of one community photograph assemble into a shared image, then physically make room for the Contigo mark.

The file embeds the official high-resolution logo derived from the supplied EPS and three selected community photographs. It includes replay, concept switching, Skip/Escape behavior, session-first playback, reduced-motion handling, and a concise homepage reveal.

## About the Design Files
These files are **design references created in HTML** — working prototypes that show intended look, motion, and behavior. They deploy fine as-is as a static site (that is what this package is set up for), but if you are implementing the final production site in another environment (WordPress/Elementor, Next.js, etc.), treat them as the spec to recreate using that environment's patterns. Inline `data-anno` / `data-mod` attributes throughout the HTML annotate how each element maps to an Elementor build (variables, interactions, loops, components) — they are inert metadata and safe to strip.

## Fidelity
**High-fidelity.** Colors, type, spacing, copy, photography, and motion are final-intent. Recreate pixel-perfectly.

## Deploying (GitHub → Vercel)
This folder is a self-contained static site — no build step.

1. Push this folder as the repo root (or set it as Vercel's Root Directory).
2. Vercel: **Framework preset = Other**, no build command, output directory = root.
3. Done. Routes: `/` (chooser), `/contigo-entry-animations-v3.html`, `/home-1.html`, `/home-2.html`, `/home-3.html`.

All images are local (`photos/`, per-direction `logo.png`); fonts load from Google Fonts (Archivo, IBM Plex Mono, Kaushan Script). There are no other external dependencies — the review-time tweaks panel (React/Babel) has been stripped from these copies.

## Shared brand system
### Colors
- Contigo Orange `#E84116` — primary accent, CTAs
- Deep Teal `#198087` — secondary; nav, dividers, icons
- Movement Purple `#5E2F8E` — tertiary; highlights, footer blocks
- Warm Cream `#FAF4EA` — main canvas
- Charcoal Black `#151515` — headlines, body
- Soft Sand `#F7E6C9` — light callouts, icon circles
- Accent Gold `#F2B33D` — sparing highlights
- Muted Coral `#E6684A` — borders, tints

### Signature device — tri-color banner
Three flat, edge-to-edge horizontal blocks — Orange → Teal → Purple — flush to the top edge, no gaps, no radius. Recurs as top-of-page strip and section accents. Core brand element; keep it.

### Typography
- **Archivo** (variable: width 62–125, weight 300–900) — headlines + body. Headlines use heavy weights (750–900), often condensed/expanded width for display moments.
- **Kaushan Script** — bilingual script accents (Amor, Comunidad, Poder, Liberación, Juntos…), echoing the logo wordmark. Intentional, not decorative.
- **IBM Plex Mono** — eyebrows, labels, data, annotations.

### Content architecture (identical across all three)
1. Hero — headline "Building long-term community power across Central Florida", CTAs (Donate / Grant opportunities)
2. Mission snapshot — origins after Pulse → long-term community infrastructure
3. Three pillars — **EDUCATE / GIVE / CONNECT** (primary wayfinding)
4. Three big ideas — Movement Building, Liberation, Community Infrastructure
5. Impact snapshot — numbers + partner quote together
6. Grant opportunities
7. Community calendar preview
8. Partner story spotlight
9. Donate CTA
10. Footer

Nav: About / Grant Opportunities / Impact / Community Calendar / Resources / Contact + prominent Donate button.

## The connective line (all three pages)
Each page has a signature scroll-driven line drawn by JS (`raices/growth.js`, `mural/painter.js`, `hilos/weaver.js`):
- Path is built at load/resize from per-section anchor points, rendered as a cubic-bézier SVG path in an absolutely-positioned full-height layer.
- **z-index: it sits behind all content** (layer z-index 1; content wrappers z-index ≥ 2). Never let it overlap text or images.
- **It must extend to the very bottom of the document** — the builders append a final curve segment from the last anchor to `docH - 8px`.
- Draw-in is scrubbed to scroll via `stroke-dasharray`/`dashoffset`; the final ~8% of scroll completes the line.
- Reduced-motion: line renders fully drawn, no scrub.

## Per-direction notes

### Home 1 — Raíces (`raices/`)
- Full-viewport hero: two-column grid `58fr / 42fr`, text left, seed-masked photo right (`photos/flowerwall-trio.webp`), SVG seedling anchored to the photo's bottom-left. Collapses to single column under 900px.
- Fixed stacked gradient layers (`#strata`) shift the page atmosphere from soil to canopy as you scroll.
- Photos are masked with organic CSS `clip-path` shapes (seed / leaf / root-knot / canopy arch). **No darkening overlays** — photos display at full brightness (the old duotone `::after` overlays were removed intentionally).
- Root-system section: three roots (Movement Building / Liberation / Community Infrastructure), each with an edge-lit masked photo.

### Home 2 — Mural (`mural/`)
- Plaster-textured wall background; photos "painted" into the wall with rough brush-edge masks and under-dabs of paint.
- Chalk line = the connective device; numbered chalk annotations mark passages.
- Poster-style cards (tape corners, slight tilt) for grants/events.

### Home 3 — Hilos (`hilos/`)
- Linen/loom background with visible warp threads; photos are stitched patches (corner cross-stitches, stitched borders, slight tilts).
- Golden thread = the connective device; embroidery-hoop circle mask for the partner spotlight.
- Running-stitch underlines on nav hover.

## Interactions & behavior (all pages)
- Sticky cream header, blurred once scrolled; anchor links smooth-jump (custom JS — **do not use `scrollIntoView`**, they animate `scrollTo`).
- Scroll-triggered reveals (`data-reveal` / `.wv` / `.hs` classes): elements animate *from* hidden; visible state is the base style; all gated on `prefers-reduced-motion: no-preference`.
- Impact counters count up on first view.
- Donate CTA opens a `<dialog>` (Home 2 & 3).
- Responsive: grids collapse ~900px; connective line hidden or simplified under 900px (Hilos removes it entirely on mobile).

## Assets
- `photos/` — 11 client-supplied community photos, recompressed to WebP (max side 1600px, q0.82). Used across all three pages; each page's HTML carries descriptive alt text.
- `raices/logo.png`, `mural/logo.png`, `hilos/logo.png` — Contigo Fund wordmark (identical file, kept per-direction so each folder is self-contained).
- Fonts via Google Fonts CDN.

## Files
```
index.html            chooser / deploy root
contigo-entry-animations-v3.html  self-contained entry-animation comparison
home-1.html           Raíces direction
home-2.html           Mural direction
home-3.html           Hilos direction
raices/               grove.css (base), strata.css (sections), growth.js (vine + reveals)
mural/                wall.css (base), paint.css (paint devices), passages.css (sections), painter.js (chalk + reveals)
hilos/                loom.css (base), weave.css (sections), weaver.js (thread + reveals)
photos/               shared photography (WebP)
```
