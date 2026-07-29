import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import test from "node:test";

const file = new URL("../contigo-entry-animations-v3.html", import.meta.url);
const html = fs.readFileSync(file, "utf8");

test("ships all four bold entry concepts with review controls", () => {
  assert.match(html, /id="entry-raices"/);
  assert.match(html, /id="entry-juntos"/);
  assert.match(html, /id="entry-amanecer"/);
  assert.match(html, /id="entry-mosaico"/);
  assert.match(html, /id="replay"/);
  assert.match(html, /id="skip"/);
  assert.match(html, /function playRaices\(/);
  assert.match(html, /function playJuntos\(/);
  assert.match(html, /function playAmanecer\(/);
  assert.match(html, /function playMosaico\(/);
  assert.equal([...html.matchAll(/<button[^>]+data-concept=/g)].length, 4);
  assert.equal([...html.matchAll(/id="entry-(?:raices|juntos|amanecer|mosaico)"/g)].length, 4);
});

test("keeps every animation below six seconds", () => {
  const durationBlock = html.match(/const durations = \{([^}]+)\}/)?.[1];
  assert.ok(durationBlock, "duration map is present");
  const durations = Object.fromEntries(
    [...durationBlock.matchAll(/(raices|juntos|amanecer|mosaico):(\d+)/g)].map((match) => [match[1], Number(match[2])]),
  );
  assert.deepEqual(durations, { raices: 4800, juntos: 5000, amanecer: 5100, mosaico: 5000 });
  for (const duration of Object.values(durations)) assert.ok(duration < 6000);
});

test("embeds the supplied official logo and three community photographs", () => {
  const assets = [...html.matchAll(/data:image\/(png|webp);base64,([^"')]+)/g)];
  assert.equal(assets.length, 4);
  assert.deepEqual(assets.map((asset) => asset[1]), ["png", "webp", "webp", "webp"]);

  const logo = Buffer.from(assets[0][2], "base64");
  assert.equal(logo.readUInt32BE(16), 1698);
  assert.equal(logo.readUInt32BE(20), 1007);
  assert.equal(
    crypto.createHash("sha256").update(logo).digest("hex"),
    "ce46b268ee5d1190c5cd9d079ffcb3e88c35ca591cdbf0901e24d8b8e8329894",
  );

  for (const [, , encoded] of assets.slice(1)) {
    const photo = Buffer.from(encoded, "base64");
    assert.equal(photo.subarray(0, 4).toString("ascii"), "RIFF");
    assert.equal(photo.subarray(8, 12).toString("ascii"), "WEBP");
  }
});

test("is portable and keeps the logo optically clean", () => {
  assert.doesNotMatch(html, /(?:src|href)="https?:\/\//i);
  assert.match(html, /\.brand-logo\s*\{[^}]*filter:none;[^}]*mix-blend-mode:normal;/s);
  assert.doesNotMatch(html, /placeholder|lorem ipsum|example\.com/i);
});

test("handles first visit, replay, skipping, switching, and reduced motion", () => {
  assert.match(html, /const SESSION_KEY = "cf-entry:bold-v5"/);
  assert.match(html, /sessionStorage\.setItem/);
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.match(html, /site\.inert = true/);
  assert.match(html, /site\.inert = false/);
  assert.match(html, /event\.key === "Escape"/);
  assert.match(html, /window\.cancelAnimationFrame\(state\.rafId\)/);
  assert.match(html, /window\.clearTimeout\(state\.initialTimer\)/);
  assert.match(html, /state\.runId === runId && state\.phase === "playing"/);
  assert.match(html, /querySelectorAll\("\.preview-dock button\[data-concept\]"\)/);
  assert.doesNotMatch(html, /querySelectorAll\("\[data-concept\]"\)/);
});

test("keeps Raíces abstract, photography-free, and slogan-free", () => {
  const raices = html.slice(html.indexOf('<div id="entry-raices"'), html.indexOf('<div id="entry-juntos"'));
  assert.match(raices, /Growth Rings/);
  assert.equal([...raices.matchAll(/class="growth-ring r\d"/g)].length, 6);
  assert.match(raices, /brand-logo rings-mark/);
  assert.doesNotMatch(raices, /<svg|photo-|canopy|tree-wing|branch|seed|slogan|The Living Line|Rooted here\. Rising together\./i);
});

test("preserves the approved Juntos, Amanecer, and Mosaico concepts exactly", () => {
  const digest = (value) => crypto.createHash("sha256").update(value).digest("hex");
  const between = (start, end) => {
    const startIndex = html.indexOf(start);
    const endIndex = html.indexOf(end, startIndex);
    assert.ok(startIndex >= 0 && endIndex > startIndex);
    return html.slice(startIndex, endIndex);
  };

  assert.equal(digest(between("    /* ================================================================\n       02 · JUNTOS", "    /* ================================================================\n       03 · AMANECER")), "1b24aa478f28d90fbfb5165a598424587619b66e149f0a879e5c0225b03f8895");
  assert.equal(digest(between("    /* ================================================================\n       03 · AMANECER", "    /* ================================================================\n       04 · MOSAICO")), "8af142e606c5f3059e3596b40be59d13054ce045266ad0efefba6a6c0618b269");
  assert.equal(digest(between('  <div id="entry-juntos"', '  <div id="entry-amanecer"')), "7b732b57448d72047404da70baf3f8680fc4c081dd3268ca99f946df86471b69");
  assert.equal(digest(between('  <div id="entry-amanecer"', '  <div id="entry-mosaico"')), "41660a3b5ad89867dadf84272214b939ae86eeb9d729c03c117eca76505ac8af");
  assert.equal(digest(between("    /* ================================================================\n       04 · MOSAICO", "    @media (max-width:1040px)")), "a44328bcca81b0e0638e61d6861bb94fc4e623d6cf1c5e885ed0fa43b3f138b9");
  assert.equal(digest(between('  <div id="entry-mosaico"', '  <script>')), "ea22633602a286930601736378f03470f3ca44b77c6263515bc9d7f0558b696f");
});

test("keeps the compact revealed homepage keyboard-safe and free of dead anchors", () => {
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  for (const anchor of anchors) assert.ok(ids.has(anchor), `#${anchor} resolves to an element`);
  assert.match(html, /const shouldFocusSite = focusSite \|\| document\.activeElement === skip/);
  assert.match(html, /window\.scrollTo\(\{ top:0, left:0, behavior:"instant" \}\)/);
});

test("inline CSS and JavaScript are syntactically balanced", () => {
  const style = html.match(/<style>([\s\S]*?)<\/style>/)?.[1];
  assert.ok(style, "style block is present");
  let depth = 0;
  for (const character of style) {
    if (character === "{") depth += 1;
    if (character === "}") depth -= 1;
    assert.ok(depth >= 0, "CSS never closes an unopened block");
  }
  assert.equal(depth, 0, "CSS blocks are balanced");

  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  assert.doesNotThrow(() => new Function(scripts[0][1]));
});

test("every referenced CSS animation has one keyframe definition", () => {
  const style = html.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";
  const keyframes = [...style.matchAll(/@keyframes\s+([\w-]+)/g)].map((match) => match[1]);
  assert.equal(new Set(keyframes).size, keyframes.length, "keyframe names are unique");
  const defined = new Set(keyframes);
  const references = [...style.matchAll(/animation:([\w-]+)\s/g)].map((match) => match[1]);
  for (const reference of references) assert.ok(defined.has(reference), `${reference} is defined`);
});
