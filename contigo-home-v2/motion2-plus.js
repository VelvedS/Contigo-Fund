/* ============================================================
   CONTIGO FUND — motion2-plus.js (v2)
   ADDITIVE motion only: hero decor, pointer parallax, global
   breath, scroll-velocity flow, word-split floating headline,
   extra translate-only scroll parallax, magnetic card tilt.
   Event-driven: no permanent frame loop.
   ============================================================ */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function off() { return reduce || document.body.classList.contains("motion-off"); }
  var root = document.documentElement;

  /* ---------- 1 · hero decor ---------- */
  var hero = document.querySelector(".hero");
  if (hero) {
    var decor = document.createElement("div");
    decor.className = "mx-hero-decor";
    decor.setAttribute("aria-hidden", "true");
    decor.innerHTML =
      '<span class="mx-ray-fan"></span>' +
      '<span class="mx-glow"></span>' +
      '<span class="mx-orbit"><i class="mx-spark">\u2738</i><i class="mx-spark">\u2738</i><i class="mx-spark">\u2738</i><i class="mx-spark">\u2738</i></span>' +
      '<span class="mx-orbit mx-orbit--2"><i class="mx-spark">\u2738</i><i class="mx-spark">\u2738</i><i class="mx-spark">\u2738</i></span>' +
      '<span class="mx-orbit mx-orbit--3"></span>' +
      '<span class="mx-conf mx-conf--o"></span><span class="mx-conf mx-conf--t"></span>' +
      '<span class="mx-conf mx-conf--p"></span><span class="mx-conf mx-conf--g"></span>';
    hero.insertBefore(decor, hero.firstChild);
  }

  /* ---------- 2 · split stacked headline lines into floating words ---------- */
  function splitWords() {
    var wi = 0;
    document.querySelectorAll(".hero-stack .h-line").forEach(function (line, li) {
      if (li === 1) return; // line 2 is the swapping word — animated per-letter instead
      if (line.querySelector(".mx-w")) { wi += line.querySelectorAll(".mx-w").length; return; }
      var parts = line.textContent.split(/(\s+)/);
      if (parts.filter(function (p) { return /\S/.test(p); }).length < 2) return;
      line.textContent = "";
      parts.forEach(function (p) {
        if (/\S/.test(p)) {
          var s = document.createElement("span");
          s.className = "mx-w";
          s.style.setProperty("--i", wi++);
          s.textContent = p;
          line.appendChild(s);
        } else if (p) line.appendChild(document.createTextNode(p));
      });
    });
  }
  splitWords();
  window.addEventListener("load", splitWords);
  setTimeout(splitWords, 900);
  setTimeout(splitWords, 2200);

  /* ---------- 2b · paired word swap: English line 2 + Spanish script ---------- */
  (function () {
    var lines = document.querySelectorAll(".hero-stack .h-line");
    var enSlot = lines[1];
    var esSlot = document.getElementById("hero-script");
    if (!enSlot || !esSlot) return;

    /* "Rooted in ___.  Built for ___." — each pair reads as one sentence */
    var PAIRS = [
      { en: "community.", es: "liberaci\u00f3n." },
      { en: "belonging.", es: "justicia." },
      { en: "trust.", es: "comunidad." },
      { en: "our people.", es: "el futuro." },
      { en: "joy.", es: "nuestro poder." }
    ];

    function letters(host, text) {
      host.textContent = "";
      var wrap = document.createElement("span");
      wrap.className = "mx-swap";
      var i = 0;
      text.split("").forEach(function (ch) {
        var s = document.createElement("span");
        s.className = "mx-l";
        s.style.setProperty("--li", i++);
        s.textContent = ch === " " ? "\u00a0" : ch;
        wrap.appendChild(s);
      });
      host.appendChild(wrap);
      return wrap;
    }

    var enWrap = letters(enSlot, PAIRS[0].en);
    var esWrap = letters(esSlot, PAIRS[0].es);
    var idx = 0;

    function cycle() {
      if (off()) { setTimeout(cycle, 2600); return; }
      enWrap.classList.add("out");
      esWrap.classList.add("out");
      setTimeout(function () {
        idx = (idx + 1) % PAIRS.length;
        enWrap = letters(enSlot, PAIRS[idx].en);
        esWrap = letters(esSlot, PAIRS[idx].es);
        setTimeout(cycle, 2600);
      }, 460);
    }
    setTimeout(cycle, 2600);
  })();

  /* ---------- 2c · mission accent word swap ---------- */
  (function () {
    var host = document.getElementById("mission-swap");
    if (!host) return;

    /* "We move resources, relationships & trust into ___" */
    var PHRASES = [
      "community hands.",
      "trusted hands.",
      "grassroots power.",
      "long-term power.",
      "movement hands.",
      "manos de la comunidad."
    ];

    function letters(text) {
      host.textContent = "";
      var wrap = document.createElement("span");
      wrap.className = "mx-swap";
      var i = 0;
      text.split("").forEach(function (ch) {
        var s = document.createElement("span");
        s.className = "mx-l";
        s.style.setProperty("--li", i++);
        s.textContent = ch === " " ? "\u00a0" : ch;
        wrap.appendChild(s);
      });
      host.appendChild(wrap);
      return wrap;
    }

    var w = letters(PHRASES[0]), idx = 0, started = false, timer = null;

    function cycle() {
      if (off()) { timer = setTimeout(cycle, 3000); return; }
      w.classList.add("out");
      timer = setTimeout(function () {
        idx = (idx + 1) % PHRASES.length;
        w = letters(PHRASES[idx]);
        timer = setTimeout(cycle, 3000);
      }, 460);
    }

    /* only run once the mission section is on screen */
    if ("IntersectionObserver" in window) {
      var io2 = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting && !started) {
          started = true;
          io2.disconnect();
          timer = setTimeout(cycle, 2200);
        }
      }, { threshold: 0.35 });
      io2.observe(host);
    } else {
      timer = setTimeout(cycle, 2200);
    }
  })();

  /* ---------- 3 · slow global breath (hero glow only) ---------- */
  setInterval(function () {
    if (off()) return;
    root.style.setProperty("--breath", (0.5 + 0.5 * Math.sin(Date.now() / 5200)).toFixed(3));
  }, 260);

  /* ---------- 4 · pointer parallax on the hero ---------- */
  var pt = { x: 0, y: 0 }, cur = { x: 0, y: 0 }, pRunning = false, heroSeen = true;
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { heroSeen = es[0].isIntersecting; }).observe(hero);
  }
  function pStep() {
    cur.x += (pt.x - cur.x) * 0.08;
    cur.y += (pt.y - cur.y) * 0.08;
    root.style.setProperty("--mxpx", (cur.x * 18).toFixed(1) + "px");
    root.style.setProperty("--mxpy", (cur.y * 13).toFixed(1) + "px");
    if (Math.abs(pt.x - cur.x) > 0.002 || Math.abs(pt.y - cur.y) > 0.002) requestAnimationFrame(pStep);
    else pRunning = false;
  }
  window.addEventListener("pointermove", function (e) {
    if (off() || !heroSeen) return;
    pt.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pt.y = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!pRunning) { pRunning = true; requestAnimationFrame(pStep); }
  }, { passive: true });

  /* ---------- 5 · scroll velocity + extra translate-only parallax ---------- */
  var paraEls = [];
  function claim(sel, speed) {
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.hasAttribute("data-parallax-child")) return;
      paraEls.push({ el: el, s: speed });
    });
  }
  claim(".mission-photos .m-photo-1", 0.07);
  claim(".mission-photos .m-photo-2", -0.05);
  claim(".pin-img image-slot", 0.06);
  claim(".spot-portrait .sp-frame", 0.05);
  claim(".impact-rays, .spot-rays, .fanned-rays", 0.11);
  claim(".footer-watermark", 0.07);

  var lastY = window.scrollY, lastT = performance.now(), vel = 0, sRunning = false, idle = 0;
  function sStep(ts) {
    var y = window.scrollY, dt = Math.max(8, ts - lastT);
    var raw = Math.max(-1, Math.min(1, (y - lastY) / dt / 2.4));
    lastY = y; lastT = ts;
    vel += (raw - vel) * 0.18;
    if (off()) vel = 0;
    root.style.setProperty("--mxv", vel.toFixed(3));

    var vh = window.innerHeight;
    for (var i = 0; i < paraEls.length; i++) {
      var p = paraEls[i], r = p.el.getBoundingClientRect();
      if (r.bottom < -240 || r.top > vh + 240) continue;
      if (off()) { p.el.style.translate = ""; continue; }
      p.el.style.translate = "0 " + (-(r.top + r.height / 2 - vh / 2) * p.s).toFixed(1) + "px";
    }
    idle = Math.abs(vel) < 0.004 ? idle + 1 : 0;
    if (idle > 12) { sRunning = false; return; }
    requestAnimationFrame(sStep);
  }
  function kick() {
    if (sRunning) return;
    sRunning = true; idle = 0; lastT = performance.now();
    requestAnimationFrame(sStep);
  }
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick, { passive: true });
  kick();

  /* ---------- 6 · magnetic hover tilt ---------- */
  /* hero photo: gentle 3D tilt tracking the pointer across the whole hero */
  (function () {
    var media = document.querySelector(".hero-media");
    if (!media || !hero) return;
    var tx = 0, cx = 0, run = false;
    function step() {
      cx += (tx - cx) * 0.08;
      media.style.setProperty("--tiltx", cx.toFixed(2) + "deg");
      if (Math.abs(tx - cx) > 0.01) requestAnimationFrame(step);
      else run = false;
    }
    function kickTilt() { if (!run) { run = true; requestAnimationFrame(step); } }
    hero.addEventListener("pointermove", function (e) {
      if (off()) return;
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 5.4;
      kickTilt();
    }, { passive: true });
    hero.addEventListener("pointerleave", function () { tx = 0; kickTilt(); });
  })();

  document.querySelectorAll(".fan-card, .grant-card, .cal-card, .stat, .tag-wall .tag, .float-card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      if (off()) return;
      var r = card.getBoundingClientRect();
      card.style.rotate = (((e.clientX - r.left) / r.width - 0.5) * 1.5).toFixed(2) + "deg";
      card.style.scale = "1.015";
    });
    card.addEventListener("pointerleave", function () {
      card.style.rotate = ""; card.style.scale = "";
    });
  });
})();
