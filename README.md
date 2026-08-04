# Contigo Fund — Homepage Handoff

Two homepage concepts, fully self-contained. Open either HTML file directly in a browser
(or serve the folder) — all CSS, JS, photos and logos are included and referenced by
relative path. Only Google Fonts loads from the network.

## Files

```
homepage-v1.html          Concept 1 — cream/warm, script lockup hero, sun-arc motifs
homepage-v2.html          Concept 2 — charcoal "movement poster", pinned split-screen storytelling

contigo-home/             assets for homepage-v1
  styles.css                base styles + layout
  motion.js                 entrance reveals, parallax, counters, header, anchors
  motion-plus.css           additive motion layer (floats, breath, hero sheen/halo)
  motion-plus.js            hero decor, pointer tilt, scroll velocity, word splitting
  image-slot.js             <image-slot> web component (drag-and-drop photo swap)
  tweaks.jsx                in-page tweaks panel (headline / script word / annotations / motion)
  tweaks-panel.jsx          tweaks panel shell
  logo.png                  primary logo
  logo-fund-cream.png       logo with cream "FUND" (footer, dark bg)
  logo-fund-white.png       logo with white "FUND" (dark bg)
  photos/                   hero, mission, impact, spotlight, avatar

contigo-home-v2/          assets for homepage-v2
  styles2.css               base styles + layout
  motion2.js                reveals, doodle draw-in, pinned split, counters, donate form
  motion2-plus.css          additive motion layer (floats, grain shift, hero halo/sheen)
  motion2-plus.js           hero decor, pointer tilt, headline + mission word swaps
  tweaks2.jsx               in-page tweaks panel
  photos/                   hero, mission, fanned cards, pinned panels, grants, spotlight
```

`contigo-home/image-slot.js` and the tweaks panels are shared by both pages —
homepage-v2 loads them from the `contigo-home/` folder, so keep both folders together.

## Brand

| Token | Hex | Use |
|---|---|---|
| Contigo Orange | `#E84116` | primary accent, CTAs |
| Deep Teal | `#198087` | secondary — nav, dividers, icons |
| Movement Purple | `#5E2F8E` | tertiary — highlights, footer blocks |
| Warm Cream | `#FAF4EA` | page background / light canvas |
| Charcoal Black | `#151515` | headlines, body copy, dark bands |
| Soft Sand | `#F7E6C9` | light callout backgrounds |
| Accent Gold | `#F2B33D` | small sparing highlights, brush underline |
| Muted Coral | `#E6684A` | borders, tints |

**Signature device — tri-color banner:** three flat edge-to-edge blocks,
Orange → Teal → Purple, flush to the top edge, no gaps, no radius.

**Type:** Bricolage Grotesque (display), Archivo (body), Kaushan Script (script accents).
All three load from Google Fonts.

## Notes for the developer

- **Photo swapping:** every photo sits in an `<image-slot>` with a `src` fallback. Drag an
  image onto a slot in the browser to replace it; the drop is stored in a
  `.image-slots.state.json` sidecar next to the HTML. For production, replace the files in
  `photos/` and keep the `src` attributes — the component falls through to `src` when no
  drop exists.
- **Motion:** `motion-plus.*` / `motion2-plus.*` are strictly additive layers. They only
  write the standalone `translate` / `rotate` / `scale` properties so they compose with the
  base transforms. Deleting those four files removes all added motion and leaves the
  original design intact.
- **Reduced motion:** every animation is disabled under
  `@media (prefers-reduced-motion: reduce)` and by adding `class="motion-off"` to `<body>`.
- **Tweaks panels** are design-review tooling (React + Babel via CDN). Remove the
  `tweaks*.jsx` script tags and the React/Babel CDN tags before production.
- **Copy is placeholder-accurate but unverified:** impact numbers ($3.5M+, 60+, 9, 10),
  grant deadlines, calendar dates and the partner-spotlight quote all need real data.
