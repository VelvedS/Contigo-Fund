/* Contigo Homepage — Tweaks panel
   Headline variant, hero script word, Elementor annotations, motion toggle */

const CONTIGO_TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "headline": "Rooted in community",
  "scriptWord": "juntos",
  "annotations": false,
  "motion": true
}/*EDITMODE-END*/;

const CONTIGO_HEADLINES = {
  "Rooted in community": '<span class="hl-fixed">Contigo means</span><span class="h1-accent hl-fixed">with you.</span><span class="hl-brush" aria-hidden="true"></span>',
  "Community power": 'Building long-term <span class="h1-accent">community power</span> across Central Florida.',
  "Community hands": 'Moving resources, relationships, and trust into <span class="h1-accent">community hands</span>.'
};

function ContigoTweaksApp() {
  const [t, setTweak] = useTweaks(CONTIGO_TWEAK_DEFAULTS);

  React.useEffect(() => {
    const h1 = document.getElementById("hero-headline");
    if (h1) {
      h1.innerHTML = CONTIGO_HEADLINES[t.headline] || CONTIGO_HEADLINES["Rooted in community"];
      if (window.mxRebuildHeadline) window.mxRebuildHeadline();
    }
  }, [t.headline]);

  React.useEffect(() => {
    const w = document.getElementById("hero-script-word");
    if (w) w.textContent = "¡" + t.scriptWord + "!";
  }, [t.scriptWord]);

  React.useEffect(() => {
    document.body.classList.toggle("show-annos", !!t.annotations);
  }, [t.annotations]);

  React.useEffect(() => {
    document.body.classList.toggle("motion-off", !t.motion);
    if (window.__refreshMotion) window.__refreshMotion();
  }, [t.motion]);

  return (
    <TweaksPanel>
      <TweakSection label="Hero"></TweakSection>
      <TweakSelect
        label="Headline"
        value={t.headline}
        options={["Rooted in community", "Community power", "Community hands"]}
        onChange={(v) => setTweak("headline", v)}
      ></TweakSelect>
      <TweakSelect
        label="Script word"
        value={t.scriptWord}
        options={["juntos", "contigo", "poder", "comunidad", "adelante"]}
        onChange={(v) => setTweak("scriptWord", v)}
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

(function mountContigoTweaks() {
  const rootEl = document.createElement("div");
  rootEl.id = "contigo-tweaks-root";
  document.body.appendChild(rootEl);
  ReactDOM.createRoot(rootEl).render(<ContigoTweaksApp></ContigoTweaksApp>);
})();
