/* ============================================================================
   CONTIGO FUND · EL MURAL — painter.js
   The painting engine. Elementor 4.2 mapping (annotated inline):
   • Wipes / stamps / slaps / rollers → V4 Interactions (Scroll into view;
     Custom start→end states; Back Out easing; stacked effects)
   • Chalk line + numeral rolls        → GSAP ScrollTrigger (beyond native)
   • Counters                          → Counter widget behavior
   ========================================================================== */
(function () {
  "use strict";
  var doc = document, W = window;
  var reduced = W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------- anchor jumps ---------- */
  doc.addEventListener("click", function (e) {
    var a = e.target.closest("[data-jump]");
    if (!a) return;
    var t = $(a.getAttribute("data-jump"));
    if (!t) return;
    e.preventDefault();
    var y = t.getBoundingClientRect().top + W.pageYOffset - 64;
    W.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  });

  /* ---------- hero paint-in sequence (Interactions: Page load, staggered) */
  var hero = $(".hero");
  if (hero) {
    if (reduced) { hero.classList.add("painted-in"); }
    else { setTimeout(function () { hero.classList.add("painted-in"); }, 80); }
  }

  /* ---------- scroll-into-view paint triggers ---------- */
  var trig = $$(".pw,[data-stamp],[data-slap],.reveal,.seam,.roller,.rays,.mark,.county-map,.tally-marks,.drips");
  if (reduced) {
    trig.forEach(function (el) { el.classList.add("on"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("on"); io.unobserve(en.target); }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    trig.forEach(function (el) { io.observe(el); });
  }

  /* ---------- monumental numerals (Counter widgets + roller reveal) ------ */
  function paintCount(el, t) {
    var target = parseFloat(el.getAttribute("data-target")) || 0;
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    var n = $(".roll", el);
    if (n) n.textContent = (target * t).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  var counting = typeof WeakSet === "function" ? new WeakSet() : null;
  function runCount(el) {
    if (counting) { if (counting.has(el)) return; counting.add(el); }
    if (reduced) { paintCount(el, 1); return; }
    var t0 = performance.now(), dur = 1700;
    (function tick(now) {
      var t = clamp((now - t0) / dur, 0, 1);
      paintCount(el, 1 - Math.pow(1 - t, 3));
      if (t < 1) requestAnimationFrame(tick);
    })(t0);
  }
  var nums = $$(".bignum");
  if (reduced) { nums.forEach(runCount); }
  else {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        nio.unobserve(en.target);
        runCount(en.target);
      });
    }, { threshold: 0.55 });
    nums.forEach(function (el) { nio.observe(el); });
  }

  /* ---------- tally wall — years since Pulse (June 12, 2016) ------------- */
  function buildTally(box) {
    var sinceEl = $("#sinceYears");
    var years = Math.floor((Date.now() - new Date(2016, 5, 12).getTime()) / 31557600000);
    if (sinceEl) sinceEl.textContent = years;
    var html = "", full = Math.floor(years / 5), rest = years % 5, g, i;
    for (g = 0; g < full; g++) {
      html += '<span class="tgroup" aria-hidden="true">';
      for (i = 0; i < 4; i++) html += '<i style="--d:' + (g * 5 + i) * 0.14 + 's"></i>';
      html += '<i class="slash" style="--d:' + (g * 5 + 4) * 0.14 + 's"></i></span>';
    }
    if (rest) {
      html += '<span class="tgroup" aria-hidden="true">';
      for (i = 0; i < rest; i++) html += '<i style="--d:' + (full * 5 + i) * 0.14 + 's"></i>';
      html += "</span>";
    }
    box.innerHTML = html;
    box.setAttribute("aria-label", years + " tally marks — " + years + " years since Pulse");
  }
  var tallyBox = $("#tallyMarks");
  if (tallyBox) buildTally(tallyBox);

  /* ---------- donation mock (GiveWP embed zone) --------------------------
     Selecting an amount paints a stroke on the wall behind the form. */
  var strokeColors = ["#E84116", "#198087", "#5E2F8E", "#F2B33D", "#E6684A"];
  var strokeCount = 0;
  var paintWords = ["Tu regalo pinta la pared. Gracias.", "Another stroke on the wall — gracias.", "The mural grows with you. Juntos.", "Wet paint — your gift is moving."];
  function paintStroke() {
    var strokesBox = $(".gf-strokes"), paintNote = $(".gf-paintnote");
    if (!strokesBox) return;
    strokeCount++;
    var s = doc.createElement("i");
    s.className = "stroke rough-s";
    s.style.cssText = "top:" + (6 + Math.random() * 82) + "%;left:" + (Math.random() * 30) + "%;width:" + (34 + Math.random() * 46) + "%;background:" + strokeColors[strokeCount % strokeColors.length] + ";rotate:" + (Math.random() * 10 - 5) + "deg;";
    strokesBox.appendChild(s);
    setTimeout(function () { s.classList.add("on"); }, 20);
    if (paintNote) paintNote.textContent = paintWords[strokeCount % paintWords.length];
    var extras = $$(".stroke", strokesBox);
    if (extras.length > 7) strokesBox.removeChild(extras[0]);
  }
  doc.addEventListener("click", function (e) {
    var b = e.target.closest(".freq button, .amounts button");
    if (!b) return;
    $$("button", b.parentElement).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
    b.setAttribute("aria-pressed", "true");
    if (b.closest(".amounts")) paintStroke();
  });
  doc.addEventListener("change", function (e) {
    if (e.target && e.target.id === "customAmt") paintStroke();
  });

  /* ---------- demo forms (Atomic Form + GiveWP placeholders) ------------- */
  doc.addEventListener("submit", function (e) {
    var f = e.target && e.target.closest ? e.target.closest("[data-demo-form]") : null;
    if (!f) return;
    e.preventDefault();
    var b = f.querySelector('button[type="submit"],button:not([type])');
    if (b) { b.textContent = "Gracias ✓"; b.disabled = true; }
  });

  /* ---------- event submission dialog (Atomic Form) ----------------------- */
  doc.addEventListener("click", function (e) {
    var o = e.target.closest("[data-open-evform]");
    if (o) { e.preventDefault(); var d = $("#evDialog"); if (d && d.showModal) d.showModal(); return; }
    if (e.target.closest("[data-close-evform]")) { var d1 = $("#evDialog"); if (d1) d1.close(); return; }
    if (e.target && e.target.id === "evDialog") e.target.close();
  });

  /* ---------- nav — painted underline follows the active passage --------- */
  function navSpy() {
    var navLinks = $$(".nav-links a[data-jump]:not(.sign)");
    var y = W.pageYOffset + W.innerHeight * 0.35, active = -1;
    navLinks.forEach(function (a, i) {
      var s = $(a.getAttribute("data-jump"));
      if (s && s.offsetTop <= y) active = i;
    });
    navLinks.forEach(function (a, i) {
      if (i === active) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  /* ---------- self-healing (live-edit DOM patches drop JS-added state) ----
     Editor patches replace nodes, losing .on classes and dead IO refs —
     re-scan on a slow cadence and re-mark/rebuild anything in view. */
  var TRIG_SEL = ".pw,[data-stamp],[data-slap],.reveal,.seam,.roller,.rays,.mark,.county-map,.tally-marks,.drips";
  var lastScan = 0;
  function rescan() {
    var now = performance.now();
    if (now - lastScan < 400) return;
    lastScan = now;
    if (hero && !doc.contains(hero)) hero = $(".hero");
    if (hero && !hero.classList.contains("painted-in")) hero.classList.add("painted-in");
    var vh = W.innerHeight;
    $$(TRIG_SEL).forEach(function (el) {
      if (el.classList.contains("on")) return;
      if (hero && hero.contains(el)) return;
      if (reduced) { el.classList.add("on"); return; }
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > vh * 0.02) el.classList.add("on");
    });
    $$(".bignum").forEach(function (el) {
      var roll = $(".roll", el);
      if (!roll || roll.textContent !== "0") return;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0) runCount(el);
    });
    var tb = $("#tallyMarks");
    if (tb && !tb.firstElementChild) buildTally(tb);
    if (chalkPath && !chalkPath.isConnected) buildChalk();
  }
  setInterval(rescan, 700);

  /* ================== THE CHALK LINE ======================================
     One SVG path snapped through [data-chalk] anchors; drawn by scroll.
     Elementor: GSAP ScrollTrigger — stroke-dashoffset scrub (beyond native) */
  var chalkWrap = $("#chalk"), chalkPath = null, chalkTip = null, chalkLen = 0;
  function buildChalk() {
    chalkWrap = $("#chalk") || chalkWrap;
    if (!chalkWrap) return;
    var anchors = $$("[data-chalk]");
    if (anchors.length < 2) return;
    var docH = doc.documentElement.scrollHeight;
    var vw = doc.documentElement.clientWidth;
    if (vw < 901) { chalkWrap.innerHTML = ""; chalkPath = null; return; }
    var pts = anchors.map(function (a) {
      var r = a.getBoundingClientRect(), yy = r.top + W.pageYOffset + r.height * 0.5;
      var side = a.getAttribute("data-chalk");
      var x = side === "l" ? vw * 0.055 : side === "r" ? vw * 0.945 : vw * 0.5;
      if (a.hasAttribute("data-chalk-x")) x = vw * parseFloat(a.getAttribute("data-chalk-x"));
      return { x: x, y: yy };
    });
    var d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      var p0 = pts[i - 1], p1 = pts[i], my = (p0.y + p1.y) / 2;
      d += " C" + p0.x.toFixed(1) + " " + my.toFixed(1) + "," + p1.x.toFixed(1) + " " + my.toFixed(1) + "," + p1.x.toFixed(1) + " " + p1.y.toFixed(1);
    }
    /* extend the chalk line to the very bottom of the wall */
    var lastPt = pts[pts.length - 1];
    if (lastPt.y < docH - 20) {
      var myEnd = (lastPt.y + docH - 8) / 2;
      d += " C" + lastPt.x.toFixed(1) + " " + myEnd.toFixed(1) + "," + (vw * 0.5).toFixed(1) + " " + myEnd.toFixed(1) + "," + (vw * 0.5).toFixed(1) + " " + (docH - 8).toFixed(1);
    }
    chalkWrap.setAttribute("viewBox", "0 0 " + vw + " " + docH);
    chalkWrap.setAttribute("preserveAspectRatio", "none");
    chalkWrap.style.height = docH + "px";
    chalkWrap.innerHTML = '<path d="' + d + '"></path><circle class="tipdot" r="6"></circle>';
    chalkPath = $("path", chalkWrap);
    chalkTip = $("circle", chalkWrap);
    chalkLen = chalkPath.getTotalLength();
    chalkPath.setAttribute("pathLength", "1000");
    scrub();
  }

  /* ---------- scroll scrub loop ---------- */
  var ticking = false;
  function scrub() {
    ticking = false;
    var max = doc.documentElement.scrollHeight - W.innerHeight;
    var p = max > 0 ? clamp(W.pageYOffset / max, 0, 1) : 1;
    if (chalkPath) {
      var t = reduced ? 1 : p;
      /* draw-on: dashed pattern up to progress, then one giant gap
         (keeps the chalk dash texture while emulating dashoffset scrub) */
      chalkPath.style.strokeDasharray = buildDash(1000 * t);
      if (chalkTip) {
        var pt = chalkPath.getPointAtLength(chalkLen * t);
        chalkTip.setAttribute("cx", pt.x); chalkTip.setAttribute("cy", pt.y);
        chalkTip.style.opacity = (t > 0.985 || t < 0.002) ? 0 : 1;
      }
    }
    navSpy();
    rescan();
  }
  /* dashed pattern up to `upto` (of 1000), then one giant gap */
  function buildDash(upto) {
    var seg = [], unit = 9.6, dash = 4.2, gap = 5.4, acc = 0;
    while (acc + unit < upto && seg.length < 400) { seg.push(dash, gap); acc += unit; }
    var remain = Math.max(0, upto - acc);
    seg.push(Math.min(dash, remain), 2000);
    return seg.join(" ");
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(scrub); } }
  W.addEventListener("scroll", onScroll, { passive: true });

  /* rebuild chalk after layout settles + on resize */
  var rto;
  W.addEventListener("resize", function () { clearTimeout(rto); rto = setTimeout(buildChalk, 220); });
  W.addEventListener("load", function () { setTimeout(buildChalk, 350); });
  if (doc.readyState === "complete") setTimeout(buildChalk, 350);
  setTimeout(buildChalk, 1400); /* fonts/img late settle */

  /* self-healing init — embedded previews can report a transient 0-width
     during iframe setup; keep retrying until the line is on the wall */
  var chalkTries = 0;
  var chalkPoll = setInterval(function () {
    if (chalkPath || ++chalkTries > 30) { clearInterval(chalkPoll); return; }
    buildChalk();
  }, 500);
  W.addEventListener("scroll", function () { if (!chalkPath) buildChalk(); }, { passive: true });
  if (W.ResizeObserver) {
    new ResizeObserver(function () { clearTimeout(rto); rto = setTimeout(buildChalk, 220); })
      .observe(doc.documentElement);
  }

})();
