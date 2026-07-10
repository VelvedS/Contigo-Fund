/* ============================================================================
   CONTIGO FUND · RAÍCES — growth engine
   Elementor/GSAP mapping (annotated inline):
   • Strata crossfade → GSAP ScrollTrigger scrub on fixed gradient layers
   • Growing line    → ONE SVG path, stroke-dashoffset scrubbed (ScrollTrigger)
   • Growth rings    → circle dashoffsets scrubbed; Counter widgets
   • Reveals         → Elementor entrance animations w/ stagger
   ========================================================================== */
(function () {
  "use strict";
  var doc = document, body = doc.body, W = window;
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
    var y = t.getBoundingClientRect().top + W.pageYOffset - 60;
    W.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  });

  /* ---------- split words (mission root-reveal) ---------- */
  function splitWords(el) {
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = doc.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(part)); }
          else {
            var s = doc.createElement("span");
            s.className = "w"; s.textContent = part;
            frag.appendChild(s);
          }
        });
        el.replaceChild(frag, n);
      } else if (n.nodeType === 1) { splitWords(n); }
    });
  }
  $$("[data-split]").forEach(splitWords);

  /* ---------- demo forms / donation mock ---------- */
  $$("[data-demo-form]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var b = f.querySelector("button");
      if (b) { b.textContent = "Gracias ✓"; }
    });
  });
  $$(".freq button, .amounts button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("button", b.parentElement).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true");
      if (b.closest(".amounts")) body.classList.add("flow-fast"); /* the flow quickens */
    });
  });

  /* ---------- reveals (Elementor entrance animations) ---------- */
  var revealEls = $$("[data-reveal], .tip, .flourish[data-self]");
  if (reduced) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- counters (Elementor Counter widgets) ---------- */
  function setCount(el, t) {
    var target = parseFloat(el.getAttribute("data-target")) || 0;
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    var n = $(".n", el);
    if (n) n.textContent = (target * t).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  var counters = $$("[data-target]");
  if (reduced) {
    counters.forEach(function (el) { setCount(el, 1); });
  } else {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, t0 = performance.now(), dur = 1900;
        (function tick(now) {
          var t = clamp((now - t0) / dur, 0, 1);
          setCount(el, 1 - Math.pow(1 - t, 3));
          if (t < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- GROWTH RINGS (impact) ----------
     SVG circles, dashoffset scrubbed; each ring lights its paired stat */
  var ringEls = $$(".rings-fig .ring"), rstats = $$(".rstat");
  ringEls.forEach(function (r) {
    var c = 2 * Math.PI * parseFloat(r.getAttribute("r"));
    r.setAttribute("stroke-dasharray", c);
    r.setAttribute("stroke-dashoffset", c);
    r._c = c;
  });
  function drawRings(p) {
    var n = ringEls.length;
    ringEls.forEach(function (r, i) {
      var rp = clamp((p * (n + 0.6) - i), 0, 1);
      r.setAttribute("stroke-dashoffset", r._c * (1 - rp));
    });
    rstats.forEach(function (s, i) {
      var ringIdx = parseInt(s.getAttribute("data-ring"), 10);
      s.classList.toggle("lit", (p * (n + 0.6) - ringIdx) > 0.55);
    });
  }

  /* ---------- REDUCED MOTION: fully-grown static illustration ---------- */
  if (reduced) {
    body.classList.add("static");
    drawRings(1);
    var mq = $("#missionScrub");
    if (mq) $$(".w", mq).forEach(function (w) { w.style.opacity = 1; });
    buildVine();
    setVineProgress(1);
    $$(".vine-node").forEach(function (n) { n.classList.add("on"); });
    return;
  }

  /* ==========================================================================
     STRATA CROSSFADE — palette position (pp: 0 ground → 5 dusk)
     ======================================================================== */
  var layers = $$("#strata .layer");
  var scenes = $$("[data-pp]"), stops = [];
  var missionEl = $("#missionScrub"), missionWords = missionEl ? $$(".w", missionEl) : [];
  var missionTop = 0, missionH = 1;
  var ringsEl = $("#impact"), ringsTop = 0, ringsH = 1;

  function measureScenes() {
    stops = scenes.map(function (el) {
      return { v: parseFloat(el.getAttribute("data-pp")), y: el.offsetTop + el.offsetHeight * 0.5 };
    }).sort(function (a, b) { return a.y - b.y; });
    if (missionEl) {
      missionTop = missionEl.getBoundingClientRect().top + W.pageYOffset;
      missionH = Math.max(missionEl.offsetHeight, 1);
    }
    if (ringsEl) { ringsTop = ringsEl.offsetTop; ringsH = Math.max(ringsEl.offsetHeight, 1); }
  }
  function palettePos(yc) {
    if (!stops.length) return 0;
    if (yc <= stops[0].y) return stops[0].v;
    for (var i = 0; i < stops.length - 1; i++) {
      var a = stops[i], b = stops[i + 1];
      if (yc >= a.y && yc <= b.y) return a.v + (b.v - a.v) * ((yc - a.y) / Math.max(b.y - a.y, 1));
    }
    return stops[stops.length - 1].v;
  }

  /* ==========================================================================
     THE GROWING LINE — path through [data-vine] anchors, scrubbed by scroll
     ======================================================================== */
  var vineWrap = $("#vine"), vineSvg, trail, tipDot = $("#vineTip");
  var vineLen = 0, yToLen = [], nodes = [];

  function buildVine() {
    if (!vineWrap) return;
    var docH = Math.max(doc.documentElement.scrollHeight, body.scrollHeight);
    var vw = doc.documentElement.clientWidth;
    var cx = vw * 0.5, narrow = vw < 800;
    var amp = narrow ? 0 : Math.min(330, vw * 0.3);

    var pts = $$("[data-vine]").map(function (el) {
      var at = parseFloat(el.getAttribute("data-vine-at") || "0.5");
      var side = el.getAttribute("data-vine") || "c";
      var x = side === "l" ? cx - amp : side === "r" ? cx + amp : cx;
      return { x: x, y: el.offsetTop + el.offsetHeight * at, el: el };
    }).sort(function (a, b) { return a.y - b.y; });
    if (pts.length < 2) return;

    var d = "M " + pts[0].x + " " + pts[0].y;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], my = (a.y + b.y) / 2;
      d += " C " + a.x + " " + my + " " + b.x + " " + my + " " + b.x + " " + b.y;
    }
    /* extend the growing line to the very bottom of the page */
    var lastPt = pts[pts.length - 1];
    if (lastPt.y < docH - 20) {
      var myEnd = (lastPt.y + docH - 8) / 2;
      d += " C " + lastPt.x + " " + myEnd + " " + cx + " " + myEnd + " " + cx + " " + (docH - 8);
    }

    vineWrap.style.height = docH + "px";
    vineWrap.innerHTML =
      '<svg width="' + vw + '" height="' + docH + '" viewBox="0 0 ' + vw + " " + docH + '">' +
      '<defs><linearGradient id="vineGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + docH + '">' +
      '<stop offset="0" stop-color="#E6684A"/><stop offset=".16" stop-color="#F2B33D"/>' +
      '<stop offset=".38" stop-color="#F7E6C9"/><stop offset=".62" stop-color="#198087"/>' +
      '<stop offset=".84" stop-color="#198087"/><stop offset="1" stop-color="#F2B33D"/>' +
      "</linearGradient></defs>" +
      '<path class="ghost" d="' + d + '" stroke="url(#vineGrad)"/>' +
      '<path class="trail" d="' + d + '" stroke="url(#vineGrad)"/>' +
      "</svg>";
    trail = $(".trail", vineWrap);
    vineLen = trail.getTotalLength();
    trail.setAttribute("stroke-dasharray", vineLen);
    trail.setAttribute("stroke-dashoffset", vineLen);

    /* y→length lookup (path is monotonic-ish in y) */
    yToLen = [];
    var N = 260;
    for (var k = 0; k <= N; k++) {
      var p = trail.getPointAtLength(vineLen * k / N);
      yToLen.push({ y: p.y, l: vineLen * k / N, x: p.x });
    }

    /* leaf nodes at each anchor */
    $$(".vine-node").forEach(function (n) { n.remove(); });
    nodes = pts.map(function (pt, idx) {
      var n = doc.createElement("i");
      n.className = "vine-node";
      n.style.left = pt.x + "px";
      n.style.top = pt.y + "px";
      var col = pt.el.getAttribute("data-vine-c");
      if (col) n.style.setProperty("--nc", col);
      n._l = lenAtY(pt.y);
      vineWrap.appendChild(n);
      return n;
    });
  }
  function lenAtY(y) {
    for (var i = 1; i < yToLen.length; i++) {
      if (yToLen[i].y >= y) {
        var a = yToLen[i - 1], b = yToLen[i];
        var t = (y - a.y) / Math.max(b.y - a.y, 0.001);
        return a.l + (b.l - a.l) * clamp(t, 0, 1);
      }
    }
    return vineLen;
  }
  function pointAtLen(l) {
    return trail ? trail.getPointAtLength(clamp(l, 0, vineLen)) : { x: 0, y: 0 };
  }
  function setVineProgress(frac) {
    if (!trail) return;
    var l = vineLen * clamp(frac, 0, 1);
    trail.setAttribute("stroke-dashoffset", vineLen - l);
    var p = pointAtLen(l);
    if (tipDot) {
      tipDot.style.left = p.x + "px";
      tipDot.style.top = p.y + "px";
      tipDot.style.opacity = (frac > 0.001 && frac < 0.999) ? 1 : 0;
    }
    nodes.forEach(function (n) { n.classList.toggle("on", l >= n._l - 2); });
  }

  /* ---------- scroll engine ---------- */
  var cur = 0, target = 0, raf = null, vineTargetLen = 0, vineCurLen = 0;

  function onScroll() {
    target = palettePos(W.pageYOffset + W.innerHeight * 0.5);
    vineTargetLen = lenAtY(W.pageYOffset + W.innerHeight * 0.72);
    /* finish the draw at the very bottom of the page */
    var maxY = Math.max(doc.documentElement.scrollHeight - W.innerHeight, 1);
    var pEnd = clamp(W.pageYOffset / maxY, 0, 1);
    if (pEnd > 0.92) vineTargetLen = Math.max(vineTargetLen, vineLen * ((pEnd - 0.92) / 0.08));
    kick();
  }
  function apply() {
    for (var i = 0; i < layers.length; i++) {
      layers[i].style.opacity = clamp(1 - Math.abs(cur - i), 0, 1);
    }
    body.classList.toggle("scrolled", W.pageYOffset > 8);
    if (trail) setVineProgress(vineCurLen / Math.max(vineLen, 1));
    /* mission root-reveal */
    if (missionWords.length) {
      var mp = clamp((W.pageYOffset + W.innerHeight * 0.78 - missionTop) / (missionH + W.innerHeight * 0.3), 0, 1);
      for (var k = 0; k < missionWords.length; k++) {
        var op = clamp((mp * missionWords.length - k) * 2.2, 0, 1);
        missionWords[k].style.opacity = (0.14 + 0.86 * op).toFixed(3);
      }
    }
    /* growth rings scrub */
    if (ringsEl) {
      var ip = clamp((W.pageYOffset + W.innerHeight * 0.85 - ringsTop) / (ringsH * 0.95), 0, 1);
      drawRings(ip);
    }
  }
  function loop() {
    cur += (target - cur) * 0.14;
    vineCurLen += (vineTargetLen - vineCurLen) * 0.14;
    if (Math.abs(target - cur) < 0.0015) cur = target;
    if (Math.abs(vineTargetLen - vineCurLen) < 0.5) vineCurLen = vineTargetLen;
    apply();
    if (cur !== target || vineCurLen !== vineTargetLen) { raf = requestAnimationFrame(loop); }
    else { raf = null; }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }

  var rszT;
  function rebuild() {
    measureScenes(); buildVine(); onScroll();
    vineCurLen = vineTargetLen; cur = target; apply();
  }
  W.addEventListener("scroll", onScroll, { passive: true });
  W.addEventListener("resize", function () { clearTimeout(rszT); rszT = setTimeout(rebuild, 150); }, { passive: true });

  rebuild();
  W.addEventListener("load", rebuild);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(rebuild);
})();
