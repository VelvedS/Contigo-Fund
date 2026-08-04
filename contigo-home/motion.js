/* ============================================================
   CONTIGO FUND — motion.js
   Replicates Elementor Pro motion behaviors:
   - entrance animations w/ staggered delays (IntersectionObserver)
   - animated counters (Counter widget)
   - word-by-word scroll scrub text reveal
   - parallax (Motion Effects: vertical scroll)
   - sticky header state
   - donation form interactions (GiveWP-style)
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function motionOff() { return reduceMotion || document.body.classList.contains("motion-off"); }

  /* ---------- hero load-in ---------- */
  window.addEventListener("load", function () {
    requestAnimationFrame(function () { document.body.classList.add("loaded"); });
  });
  // fallback if load already fired or hangs
  setTimeout(function () { document.body.classList.add("loaded"); }, 1200);

  /* ---------- sticky header shadow ---------- */
  var header = document.querySelector(".site-header");
  function onHeaderScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onHeaderScroll, { passive: true });
  onHeaderScroll();

  /* ---------- entrance reveals (Elementor _animation + delay) ---------- */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      var delay = parseInt(el.getAttribute("data-delay") || "0", 10);
      setTimeout(function () { el.classList.add("in-view"); }, motionOff() ? 0 : delay);
      revealIO.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("[data-reveal]").forEach(function (el) { revealIO.observe(el); });

  /* ---------- animated counters ---------- */
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-target"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var duration = 1800;
    var start = null;
    function fmt(v) {
      return v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    }
    if (motionOff()) { el.textContent = fmt(target); return; }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counterIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterIO.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll("[data-target]").forEach(function (el) { counterIO.observe(el); });

  /* ---------- word-by-word scrub reveal ---------- */
  var scrubEls = [];
  document.querySelectorAll("[data-scrub]").forEach(function (el) {
    var hotWords = (el.getAttribute("data-hot") || "").toLowerCase().split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach(function (w, i) {
      var span = document.createElement("span");
      span.className = "w";
      var clean = w.toLowerCase().replace(/[^\wáéíóúñü-]/g, "");
      if (hotWords.indexOf(clean) !== -1) span.classList.add("hot");
      span.textContent = w;
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    scrubEls.push({ el: el, spans: el.querySelectorAll(".w") });
  });

  function updateScrub() {
    var vh = window.innerHeight;
    scrubEls.forEach(function (item) {
      var rect = item.el.getBoundingClientRect();
      // progress: 0 when element top hits 88% of viewport, 1 when it reaches 35%
      var startY = vh * 0.88, endY = vh * 0.35;
      var p = (startY - rect.top) / (startY - endY);
      p = Math.max(0, Math.min(1, p));
      if (motionOff()) p = 1;
      var litCount = Math.floor(p * item.spans.length);
      item.spans.forEach(function (s, i) { s.classList.toggle("lit", i < litCount); });
    });
  }

  /* ---------- parallax (Motion Effects: vertical scroll) ---------- */
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll("[data-parallax-child]"));
  function updateParallax() {
    if (motionOff()) return;
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var parent = el.closest("[data-parallax]") || el.parentElement;
      var rect = parent.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      var speed = parseFloat(el.getAttribute("data-parallax-child")) || 0.12;
      var center = rect.top + rect.height / 2 - vh / 2;
      el.style.transform = "translateY(" + (-center * speed).toFixed(1) + "px)";
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      updateScrub();
      updateParallax();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateScrub();
  updateParallax();
  // re-run when tweaks toggle motion
  window.__refreshMotion = function () { updateScrub(); updateParallax(); };

  /* ---------- donation form (GiveWP-style mock) ---------- */
  document.querySelectorAll(".give-card").forEach(function (card) {
    var freqBtns = card.querySelectorAll(".freq-toggle button");
    freqBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        freqBtns.forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
      });
    });
    var amtBtns = card.querySelectorAll(".give-amounts button");
    var custom = card.querySelector(".give-custom input");
    amtBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        amtBtns.forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        if (custom) custom.value = "";
      });
    });
    if (custom) {
      custom.addEventListener("input", function () {
        amtBtns.forEach(function (x) { x.classList.remove("active"); });
      });
    }
  });

  /* ---------- smooth in-page anchors (no scrollIntoView) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href").slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      var y = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: motionOff() ? "auto" : "smooth" });
    });
  });
})();
