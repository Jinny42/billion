/* 스크롤 등장 애니메이션 · 헤더 그림자 */
(function () {
  var root = document.documentElement;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;
  root.classList.add("motion");

  // 그리드 안의 항목은 순서대로 조금씩 늦게 등장
  var GROUPS = ".card-grid, .info-grid, .values, .btn-row, .faq, .steps, .booking-grid";
  var SINGLE = "main section .section-head, main section .about-inner > *, main section .cta-inner > *, main section .container > h2, main section .container > p, main section .container > table, main section .container > .map-embed, main section .container > .more-link, main details, .page-hero .container > *";

  var targets = [];
  document.querySelectorAll(SINGLE).forEach(function (el) {
    if (el.closest(".hero")) return;
    el.classList.add("reveal"); targets.push(el);
  });
  document.querySelectorAll(GROUPS).forEach(function (g) {
    if (g.closest(".hero")) return;
    Array.prototype.forEach.call(g.children, function (el, i) {
      if (el.classList.contains("reveal")) return;
      el.classList.add("reveal");
      el.style.transitionDelay = Math.min(i, 7) * 80 + "ms";
      targets.push(el);
    });
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  targets.forEach(function (el) { io.observe(el); });

  // 스크롤 시 헤더 그림자
  var header = document.querySelector(".header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
