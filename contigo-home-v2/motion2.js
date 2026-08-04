/* ============================================================
   CONTIGO FUND — motion2.js (Movement Poster concept)
   - entrance reveals + stagger (Elementor entrance animations)
   - SVG doodle line draw-in on scroll
   - pinned split-screen storytelling (Elementor sticky container)
   - animated counters (Counter widget)
   - header transparent → solid (Faun pattern)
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
  setTimeout(function () { document.body.classList.add("loaded"); }, 1200);

  /* ---------- header solid on scroll ---------- */
  var header = document.querySelector(".site-header");
  function onHeaderScroll() {
    if (!header) return;
    header.classList.toggle("solid", window.scrollY > 60);
  }
  window.addEventListener("scroll", onHeaderScroll, { passive: true });
  onHeaderScroll();

  /* ---------- entrance reveals ---------- */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      var delay = parseInt(el.getAttribute("data-delay") || "0", 10);
      setTimeout(function () { el.classList.add("in-view"); }, motionOff() ? 0 : delay);
      revealIO.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("[data-reveal], [data-fan]").forEach(function (el) { revealIO.observe(el); });

  /* ---------- doodle draw-in ---------- */
  var doodleIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("drawn");
      doodleIO.unobserve(entry.target);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll(".doodle").forEach(function (el) { doodleIO.observe(el); });

  /* ---------- animated counters ---------- */
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-target"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var duration = 1800, start = null;
    function fmt(v) { return v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }); }
    if (motionOff()) { el.textContent = fmt(target); return; }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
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

  /* ---------- pinned split-screen storytelling ---------- */
  var pinImgs = Array.prototype.slice.call(document.querySelectorAll(".pin-right .pin-img"));
  var pinPanels = Array.prototype.slice.call(document.querySelectorAll(".pin-panel"));
  var pinDots = Array.prototype.slice.call(document.querySelectorAll(".pin-progress .pp"));
  function setPinActive(idx) {
    pinPanels.forEach(function (p, i) { p.classList.toggle("active", i === idx); });
    pinDots.forEach(function (d, i) { d.classList.toggle("on", i <= idx); });
  }
  if (pinImgs.length) {
    var pinIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        setPinActive(pinImgs.indexOf(entry.target));
      });
    }, { threshold: 0.55 });
    pinImgs.forEach(function (img) { pinIO.observe(img); });
    setPinActive(0);
  }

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
      var y = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: y, behavior: motionOff() ? "auto" : "smooth" });
    });
  });
})();
