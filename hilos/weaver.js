/* ============================================================================
   CONTIGO FUND · HILOS — weaver.js
   The weaving engine. Elementor 4.2 mapping (annotated inline):
   • Weave hand-offs / stitch-ons / thread fills → V4 Interactions
     (Scroll into view; Custom start→end states; Back Out; While scrolling)
   • Golden thread, stitch text, fray & reweave  → GSAP ScrollTrigger
     (stroke-dashoffset + path scrub — beyond native)
   • Counters                                    → Counter widget behavior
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

  /* ---------- stitch-text: split into chars (embroidered letter-by-letter) */
  function splitStitch(el) {
    var txt = el.textContent, frag = doc.createDocumentFragment();
    el.textContent = "";
    txt.split("").forEach(function (c, i) {
      if (c === " ") { frag.appendChild(doc.createTextNode(" ")); return; }
      var s = doc.createElement("span");
      s.className = "ch"; s.style.setProperty("--i", i); s.textContent = c;
      frag.appendChild(s);
    });
    el.appendChild(frag);
  }
  $$(".stitch-text").forEach(splitStitch);

  /* ---------- hero weave-in (Page-load Interactions, staggered) ---------- */
  var hero = $(".hero");
  if (hero) {
    if (reduced) {
      hero.classList.add("woven-in");
      $$(".stitch-text,.runstitch", hero).forEach(function (el) { el.classList.add("on"); });
    } else {
      setTimeout(function () {
        hero.classList.add("woven-in");
        $$(".stitch-text,.runstitch", hero).forEach(function (el) { el.classList.add("on"); });
      }, 80);
    }
  }

  /* ---------- scroll-into-view triggers ---------- */
  var trig = $$(".wv,[data-stitchon],.runstitch,.county-cloth,.rows-weave,.thread-item,.stitch-text:not(.hs)");
  trig = trig.filter(function (el) { return !hero || !hero.contains(el); });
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

  /* ---------- embroidered counters (Counter widgets) ---------- */
  function stitchCount(el, t) {
    var target = parseFloat(el.getAttribute("data-target")) || 0;
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    var n = $(".roll", el);
    if (n) n.textContent = (target * t).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  var counting = typeof WeakSet === "function" ? new WeakSet() : null;
  function runCount(el) {
    if (counting) { if (counting.has(el)) return; counting.add(el); }
    if (reduced) { stitchCount(el, 1); return; }
    var t0 = performance.now(), dur = 1700;
    (function tick(now) {
      var t = clamp((now - t0) / dur, 0, 1);
      stitchCount(el, 1 - Math.pow(1 - t, 3));
      if (t < 1) requestAnimationFrame(tick);
    })(t0);
  }
  var nums = $$(".stitchnum");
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

  /* ---------- rows in the weave — years since Pulse (June 12, 2016) ------ */
  function buildRows(box) {
    var sinceEl = $("#sinceYears");
    var years = Math.floor((Date.now() - new Date(2016, 5, 12).getTime()) / 31557600000);
    if (sinceEl) sinceEl.textContent = years;
    var html = "";
    for (var i = 0; i < years; i++) html += '<span class="row" style="--d:' + (i * 0.12).toFixed(2) + 's"></span>';
    box.innerHTML = html;
    box.setAttribute("aria-label", years + " completed rows in the weave — " + years + " years since Pulse");
  }
  var rowsBox = $("#rowsWeave");
  if (rowsBox) buildRows(rowsBox);

  /* ---------- FRAY & REWEAVE (the tension beat) ---------------------------
     Elementor: paired While-scrolling Custom moves reversing direction;
     here: path control points scrubbed by section progress (GSAP zone). */
  var fray = $(".fray"), fraySvg = null, frayPaths = [];
  var FY = [22, 46, 70, 94, 118, 142], FCOL = ["#198087", "#E84116", "#F2B33D", "#5E2F8E", "#E6684A", "#198087"];
  function buildFray() {
    fray = $(".fray");
    fraySvg = fray ? $("svg", fray) : null;
    frayPaths = [];
    if (!fray || !fraySvg) return;
    fraySvg.innerHTML = "";
    FY.forEach(function (y, i) {
      var p = doc.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("stroke", FCOL[i]);
      fraySvg.appendChild(p);
      frayPaths.push({ el: p, y: y, amp: (i % 2 ? -1 : 1) * (16 + i * 6) });
    });
    setFray(reduced ? 1 : 0);
  }
  buildFray();
  function setFray(p) {
    /* 0→.55 threads pull loose; .55→1 hands pull them back tighter */
    var f = p < 0.55 ? (p / 0.55) : Math.max(0, 1 - (p - 0.55) / 0.4);
    f = Math.sin(f * Math.PI / 2);
    frayPaths.forEach(function (t, i) {
      var k = t.amp * f;
      var d = "M0 " + t.y +
        " C 220 " + (t.y + k * 0.6) + ", 340 " + (t.y - k) + ", 450 " + (t.y + k) +
        " C 560 " + (t.y + k * -0.8) + ", 680 " + (t.y + k * 0.5) + ", 900 " + t.y;
      t.el.setAttribute("d", d);
      t.el.setAttribute("stroke-width", p > 0.75 ? 3.6 : 3);
    });
    if (fray) fray.classList.toggle("rewoven", p > 0.72);
  }

  /* ---------- donation — every gift adds a thread to the weave ----------- */
  var thrColors = ["#E84116", "#198087", "#5E2F8E", "#F2B33D", "#E6684A"];
  var thrCount = 0;
  var thrWords = ["Un hilo más — gracias.", "Your thread is in the weave. Juntos.", "The cloth grows stronger contigo.", "Woven in — hoy y siempre."];
  function addThread() {
    var threadBox = $(".gf-threads"), stitchNote = $(".gf-stitchnote");
    if (!threadBox) return;
    thrCount++;
    var s = doc.createElement("i");
    s.style.cssText = "top:" + (5 + Math.random() * 88) + "%;left:" + (Math.random() * 14) + "%;width:" + (60 + Math.random() * 38) + "%;background:" + thrColors[thrCount % thrColors.length] + ";rotate:" + (Math.random() * 5 - 2.5) + "deg;";
    threadBox.appendChild(s);
    setTimeout(function () { s.classList.add("on"); }, 20);
    if (stitchNote) stitchNote.textContent = thrWords[thrCount % thrWords.length];
    var all = $$("i", threadBox);
    if (all.length > 8) threadBox.removeChild(all[0]);
  }
  doc.addEventListener("click", function (e) {
    var b = e.target.closest(".freq button, .amounts button");
    if (!b) return;
    $$("button", b.parentElement).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
    b.setAttribute("aria-pressed", "true");
    if (b.closest(".amounts")) addThread();
  });
  doc.addEventListener("change", function (e) {
    if (e.target && e.target.id === "customAmt") addThread();
  });

  /* ---------- demo forms (Atomic Form + GiveWP placeholders) ------------- */
  doc.addEventListener("submit", function (e) {
    var f = e.target && e.target.closest ? e.target.closest("[data-demo-form]") : null;
    if (!f) return;
    e.preventDefault();
    var b = f.querySelector('button[type="submit"],button:not([type])');
    if (b) { b.textContent = "Gracias ✓"; b.disabled = true; }
  });

  /* ---------- event submission dialog (Atomic Form) ---------------------- */
  doc.addEventListener("click", function (e) {
    var o = e.target.closest("[data-open-evform]");
    if (o) { e.preventDefault(); var d = $("#evDialog"); if (d && d.showModal) d.showModal(); return; }
    if (e.target.closest("[data-close-evform]")) { var d1 = $("#evDialog"); if (d1) d1.close(); return; }
    if (e.target && e.target.id === "evDialog") e.target.close();
  });

  /* ---------- nav spy ---------- */
  function navSpy() {
    var navLinks = $$(".nav-links a[data-jump]:not(.tag-btn)");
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
     Editor patches replace nodes, losing .on classes and IO refs. Re-scan on
     a slow cadence and re-mark/rebuild anything in view. */
  var TRIG_SEL = ".wv,[data-stitchon],.runstitch,.county-cloth,.rows-weave,.thread-item,.stitch-text";
  var lastScan = 0;
  function rescan() {
    var now = performance.now();
    if (now - lastScan < 400) return;
    lastScan = now;
    if (hero && !doc.contains(hero)) hero = $(".hero");
    if (hero) {
      if (!hero.classList.contains("woven-in")) hero.classList.add("woven-in");
      $$(".stitch-text,.runstitch", hero).forEach(function (el) { el.classList.add("on"); });
    }
    $$(".stitch-text").forEach(function (el) { if (!$(".ch", el)) splitStitch(el); });
    var vh = W.innerHeight;
    $$(TRIG_SEL).forEach(function (el) {
      if (el.classList.contains("on")) return;
      if (hero && hero.contains(el)) return;
      if (reduced) { el.classList.add("on"); return; }
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > vh * 0.02) el.classList.add("on");
    });
    $$(".stitchnum").forEach(function (el) {
      var roll = $(".roll", el);
      if (!roll || roll.textContent !== "0") return;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0) runCount(el);
    });
    var rb = $("#rowsWeave");
    if (rb && !rb.firstElementChild) buildRows(rb);
    var f2 = $(".fray");
    if (f2) {
      var s2 = $("svg", f2);
      if (s2 && !s2.firstElementChild) buildFray(); else fray = f2;
    }
    if (thPath && !thPath.isConnected) buildThread();
  }
  setInterval(rescan, 700);

  /* ================== THE GOLDEN THREAD ===================================
     One unbroken SVG path through [data-thread] anchors, drawn by scroll —
     ends dangling at the unfinished edge (the next thread is yours).
     Elementor: GSAP ScrollTrigger — stroke-dashoffset scrub. */
  var thWrap = $("#hilo"), thPath = null, thTip = null, thLen = 0;
  function buildThread() {
    thWrap = $("#hilo") || thWrap;
    if (!thWrap) return;
    var anchors = $$("[data-thread]");
    if (anchors.length < 2) return;
    var docH = doc.documentElement.scrollHeight;
    var vw = doc.documentElement.clientWidth;
    if (vw < 901 || vw === 0) { thWrap.innerHTML = ""; thPath = null; return; }
    var pts = anchors.map(function (a) {
      var r = a.getBoundingClientRect(), yy = r.top + W.pageYOffset + r.height * 0.5;
      var side = a.getAttribute("data-thread");
      var x = side === "l" ? vw * 0.06 : side === "r" ? vw * 0.94 : vw * 0.5;
      if (a.hasAttribute("data-thread-x")) x = vw * parseFloat(a.getAttribute("data-thread-x"));
      return { x: x, y: yy };
    });
    var d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      var p0 = pts[i - 1], p1 = pts[i], my = (p0.y + p1.y) / 2;
      d += " C" + p0.x.toFixed(1) + " " + my.toFixed(1) + "," + p1.x.toFixed(1) + " " + my.toFixed(1) + "," + p1.x.toFixed(1) + " " + p1.y.toFixed(1);
    }
    /* extend the golden thread to the very bottom of the cloth */
    var lastPt = pts[pts.length - 1];
    if (lastPt.y < docH - 20) {
      var myEnd = (lastPt.y + docH - 8) / 2;
      d += " C" + lastPt.x.toFixed(1) + " " + myEnd.toFixed(1) + "," + (vw * 0.5).toFixed(1) + " " + myEnd.toFixed(1) + "," + (vw * 0.5).toFixed(1) + " " + (docH - 8).toFixed(1);
    }
    thWrap.setAttribute("viewBox", "0 0 " + vw + " " + docH);
    thWrap.setAttribute("preserveAspectRatio", "none");
    thWrap.style.height = docH + "px";
    thWrap.innerHTML = '<path d="' + d + '" pathLength="1000"></path><circle class="needle" r="5.5"></circle>';
    thPath = $("path", thWrap);
    thTip = $("circle", thWrap);
    thLen = thPath.getTotalLength();
    scrub();
  }

  var ticking = false;
  function scrub() {
    ticking = false;
    var max = doc.documentElement.scrollHeight - W.innerHeight;
    var p = max > 0 ? clamp(W.pageYOffset / max, 0, 1) : 1;
    if (thPath) {
      var t = reduced ? 1 : p;
      thPath.style.strokeDasharray = (1000 * t) + " 2000";
      if (thTip) {
        var pt = thPath.getPointAtLength(thLen * t);
        thTip.setAttribute("cx", pt.x); thTip.setAttribute("cy", pt.y);
        thTip.style.opacity = (t > 0.985 || t < 0.002) ? 0 : 1;
      }
    }
    /* fray scrub — progress of the fray block through the viewport */
    if (fray && !reduced) {
      var r = fray.getBoundingClientRect(), vh = W.innerHeight;
      var fp = clamp((vh * 0.9 - r.top) / (vh * 0.9 + r.height - vh * 0.28), 0, 1);
      setFray(fp);
    }
    navSpy();
    rescan();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(scrub); } }
  W.addEventListener("scroll", onScroll, { passive: true });

  /* self-healing thread init (embedded previews may report transient 0-width) */
  var rto;
  W.addEventListener("resize", function () { clearTimeout(rto); rto = setTimeout(buildThread, 220); });
  W.addEventListener("load", function () { setTimeout(buildThread, 350); });
  if (doc.readyState === "complete") setTimeout(buildThread, 350);
  setTimeout(buildThread, 1400);
  var thTries = 0;
  var thPoll = setInterval(function () {
    if (thPath || ++thTries > 30) { clearInterval(thPoll); return; }
    buildThread();
  }, 500);
  W.addEventListener("scroll", function () { if (!thPath) buildThread(); }, { passive: true });
  if (W.ResizeObserver) {
    new ResizeObserver(function () { clearTimeout(rto); rto = setTimeout(buildThread, 220); })
      .observe(doc.documentElement);
  }

})();
