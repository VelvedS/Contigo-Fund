import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import test from "node:test";

const file = new URL("../contigo-entry-animations-v3.html", import.meta.url);
const html = fs.readFileSync(file, "utf8");

test("ships all three bold entry concepts with review controls", () => {
  assert.match(html, /id="entry-raices"/);
  assert.match(html, /id="entry-juntos"/);
  assert.match(html, /id="entry-amanecer"/);
  assert.match(html, /id="replay"/);
  assert.match(html, /id="skip"/);
  assert.match(html, /function playRaices\(/);
  assert.match(html, /function playJuntos\(/);
  assert.match(html, /function playAmanecer\(/);
});

test("keeps every animation below six seconds", () => {
  const durationBlock = html.match(/const durations = \{([^}]+)\}/)?.[1];
  assert.ok(durationBlock, "duration map is present");
  const durations = Object.fromEntries(
    [...durationBlock.matchAll(/(raices|juntos|amanecer):(\d+)/g)].map((match) => [match[1], Number(match[2])]),
  );
  assert.deepEqual(durations, { raices: 4900, juntos: 5000, amanecer: 5100 });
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
  assert.match(html, /const SESSION_KEY = "cf-entry:bold-v3"/);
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
