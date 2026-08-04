/* Contigo Homepage v2 (Movement Poster) — Tweaks panel */

const POSTER_TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "headline": "Rooted in community",
  "annotations": false,
  "motion": true
}/*EDITMODE-END*/;

const POSTER_HEADLINES = {
  "Rooted in community": { lines: ["Rooted in", "community.", "Built for"], script: "liberación" },
  // overwritten at mount with whatever is actually in the HTML, so direct
  // edits to the hero text survive reloads (see captureDomHeadline below)
  "Community power": { lines: ["Building", "community", "power"], script: "¡juntos!" },
  "Resources & trust": { lines: ["Resources.", "Relationships.", "Trust."], script: "contigo" }
};

/* Make the HTML the source of truth for the default headline:
   capture what's in the DOM right now and store it as the default
   variant, so direct edits to the hero text are never clobbered. */
(function captureDomHeadline() {
  const stack = document.getElementById("hero-stack");
  const scriptEl = document.getElementById("hero-script");
  if (!stack) return;
  POSTER_HEADLINES[POSTER_TWEAK_DEFAULTS.headline] = {
    lines: [...stack.querySelectorAll(".h-line")].map((el) => el.textContent),
    script: scriptEl ? scriptEl.textContent : ""
  };
})();

function PosterTweaksApp() {
  const [t, setTweak] = useTweaks(POSTER_TWEAK_DEFAULTS);

  React.useEffect(() => {
    const v = POSTER_HEADLINES[t.headline] || POSTER_HEADLINES[POSTER_TWEAK_DEFAULTS.headline];
    const stack = document.getElementById("hero-stack");
    const scriptEl = document.getElementById("hero-script");
    if (stack) {
      stack.querySelectorAll(".h-line").forEach((el, i) => { el.textContent = v.lines[i] || ""; });
    }
    if (scriptEl) scriptEl.textContent = v.script;
  }, [t.headline]);

  React.useEffect(() => {
    document.body.classList.toggle("show-annos", !!t.annotations);
  }, [t.annotations]);

  React.useEffect(() => {
    document.body.classList.toggle("motion-off", !t.motion);
  }, [t.motion]);

  return (
    <TweaksPanel>
      <TweakSection label="Hero"></TweakSection>
      <TweakSelect
        label="Headline"
        value={t.headline}
        options={["Rooted in community", "Community power", "Resources & trust"]}
        onChange={(v) => setTweak("headline", v)}
      ></TweakSelect>
      <TweakSection label="Prototype"></TweakSection>
      <TweakToggle
        label="Motion effects"
        value={t.motion}
        onChange={(v) => setTweak("motion", v)}
      ></TweakToggle>
      <TweakToggle
        label="Elementor annotations"
        value={t.annotations}
        onChange={(v) => setTweak("annotations", v)}
      ></TweakToggle>
    </TweaksPanel>
  );
}

(function mountPosterTweaks() {
  const rootEl = document.createElement("div");
  rootEl.id = "poster-tweaks-root";
  document.body.appendChild(rootEl);
  ReactDOM.createRoot(rootEl).render(<PosterTweaksApp></PosterTweaksApp>);
})();
