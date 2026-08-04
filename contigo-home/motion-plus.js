/* ============================================================
   CONTIGO FUND — motion-plus.js (v1)
   ADDITIVE motion only: hero decor layers, pointer parallax,
   global breath, scroll-velocity flow, word-split floating
   headline, extra scroll parallax, magnetic card tilt.
   Writes only `translate` (never `transform`) so it composes
   with the existing motion.js parallax and hover states.
   Event-driven: no permanent frame loop.
   ============================================================ */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function off() { return reduce || document.body.classList.contains("motion-off"); }
  var root = document.documentElement;

  /* ---------- 1 · hero decor layers ---------- */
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

  /* ---------- 2 · split the hero headline into floating words ---------- */
  function splitWords() {
    var h1 = document.getElementById("hero-headline");
    if (!h1 || h1.querySelector(".mx-w")) return;
    var wi = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          if (!parts.some(function (p) { return /\S/.test(p); })) return;
          var frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (/\S/.test(p)) {
              var s = document.createElement("span");
              s.className = "mx-w";
              s.style.setProperty("--i", wi++);
              s.textContent = p;
              frag.appendChild(s);
            } else if (p) frag.appendChild(document.createTextNode(p));
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR" && !n.classList.contains("mx-w") && n.id !== "hero-swap-a" && n.id !== "hero-swap-b") walk(n);
      });
    })(h1);
  }
  splitWords();
  window.addEventListener("load", splitWords);
  setTimeout(splitWords, 900);
  setTimeout(splitWords, 2200);
  document.querySelectorAll(".mission-statement .w").forEach(function (w, i) {
    w.style.setProperty("--i", i);
  });

  /* ---------- 2b · paired headline word swap (per-letter rotation) ---------- */
  (function () {
    /* "Rooted in ___.  Built for ___." — each pair reads as one sentence */
    var PAIRS = [
      { a: "community.", b: "liberation." },
      { a: "trust.", b: "justice." },
      { a: "belonging.", b: "dignity." },
      { a: "our people.", b: "the future." },
      { a: "raíces.", b: "real power." }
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

    var a, b, wa, wb, idx = 0, timer = null;

    function paint() {
      if (!a || !b) return;
      wa = letters(a, PAIRS[idx].a);
      wb = letters(b, PAIRS[idx].b);
    }

    function cycle() {
      if (!a || !b || !a.isConnected || !b.isConnected) { timer = setTimeout(cycle, 900); return; }
      if (off()) { timer = setTimeout(cycle, 2600); return; }
      if (wa) wa.classList.add("out");
      if (wb) wb.classList.add("out");
      timer = setTimeout(function () {
        idx = (idx + 1) % PAIRS.length;
        paint();
        timer = setTimeout(cycle, 2600);
      }, 460);
    }

    /* (re)attach — called on load and whenever the tweaks panel rewrites the h1 */
    function attach() {
      a = document.getElementById("hero-swap-a");
      b = document.getElementById("hero-swap-b");
      if (!a || !b) return;
      if (a.querySelector(".mx-swap") && b.querySelector(".mx-swap")) {
        wa = a.querySelector(".mx-swap");
        wb = b.querySelector(".mx-swap");
        return;
      }
      idx = 0;
      paint();
      if (timer) clearTimeout(timer);
      timer = setTimeout(cycle, 2600);
    }
    window.mxRebuildHeadline = function () { splitWords(); attach(); };
    attach();
    window.addEventListener("load", attach);
    setTimeout(attach, 900);
    setTimeout(attach, 2200);
  })();

  /* ---------- 3 · slow global breath (drives the hero glow only) ---------- */
  setInterval(function () {
    if (off()) return;
    root.style.setProperty("--breath", (0.5 + 0.5 * Math.sin(Date.now() / 5200)).toFixed(3));
  }, 260);

  /* ---------- 4 · pointer parallax on the hero (settles, then stops) ---------- */
  var pt = { x: 0, y: 0 }, cur = { x: 0, y: 0 }, pRunning = false, heroSeen = true;
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { heroSeen = es[0].isIntersecting; })
      .observe(hero);
  }
  function pStep() {
    cur.x += (pt.x - cur.x) * 0.08;
    cur.y += (pt.y - cur.y) * 0.08;
    root.style.setProperty("--mxpx", (cur.x * 16).toFixed(1) + "px");
    root.style.setProperty("--mxpy", (cur.y * 12).toFixed(1) + "px");
    if (Math.abs(pt.x - cur.x) > 0.002 || Math.abs(pt.y - cur.y) > 0.002) {
      requestAnimationFrame(pStep);
    } else pRunning = false;
  }
  window.addEventListener("pointermove", function (e) {
    if (off() || !heroSeen) return;
    pt.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pt.y = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!pRunning) { pRunning = true; requestAnimationFrame(pStep); }
  }, { passive: true });

  /* ---------- 5 · scroll: velocity + extra translate-only parallax ---------- */
  var paraEls = [];
  function claim(sel, speed) {
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.hasAttribute("data-parallax-child")) return; // motion.js owns those
      paraEls.push({ el: el, s: speed });
    });
  }
  claim(".mission .sun-arcs--mission", 0.10);
  claim(".idea-row .i-desc", 0.03);
  claim(".spot-card", 0.05);
  claim(".donate .sun-arcs--donate", 0.12);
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
    var tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    function step() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      media.style.setProperty("--tiltx", cx.toFixed(2) + "deg");
      media.style.setProperty("--tilty", cy.toFixed(2) + "deg");
      if (Math.abs(tx - cx) > 0.01 || Math.abs(ty - cy) > 0.01) requestAnimationFrame(step);
      else run = false;
    }
    function aim(e) {
      if (off()) return;
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 5.2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * -3.4;
      if (!run) { run = true; requestAnimationFrame(step); }
    }
    hero.addEventListener("pointermove", aim, { passive: true });
    hero.addEventListener("pointerleave", function () {
      tx = 0; ty = 0;
      if (!run) { run = true; requestAnimationFrame(step); }
    });
  })();

  document.querySelectorAll(".pillar-card, .grant-card, .cal-item, .stat, .g-item, .support-grid .s-tile").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      if (off()) return;
      var r = card.getBoundingClientRect();
      card.style.rotate = (((e.clientX - r.left) / r.width - 0.5) * 1.4).toFixed(2) + "deg";
      card.style.scale = "1.012";
    });
    card.addEventListener("pointerleave", function () {
      card.style.rotate = ""; card.style.scale = "";
    });
  });
})();
