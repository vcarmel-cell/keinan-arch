(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* menu */
  const tg = $(".menu-tg"), nav = $("#nav");
  if (tg && nav) {
    tg.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      tg.setAttribute("aria-expanded", open);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); tg.setAttribute("aria-expanded", false); tg.focus(); }
    });
  }
  $$(".sub-tg").forEach(b => b.addEventListener("click", () => {
    const li = b.closest(".has-sub"); const o = li.classList.toggle("open"); b.setAttribute("aria-expanded", o);
  }));

  /* hero slider */
  const view = $("[data-slider]");
  if (view) {
    const slides = $$(".slide", view), title = $("[data-slide-title]"), link = $("[data-slide-link]"), count = $("[data-count]");
    let i = 0, timer = null, paused = false;
    const show = n => {
      slides[i].classList.remove("is-on");
      i = (n + slides.length) % slides.length;
      const s = slides[i], im = $("img", s);
      if (im.loading === "lazy") im.loading = "eager";
      s.classList.add("is-on");
      title.textContent = s.dataset.title; link.href = s.dataset.href;
      const pad = n => String(n).padStart(2, "0");
      count.textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
      const nx = $("img", slides[(i + 1) % slides.length]); if (nx) nx.loading = "eager";
    };
    const tick = () => { if (!paused && !document.hidden) show(i + 1); };
    if (!reduce) timer = setInterval(tick, 6000);
    $("[data-next]").addEventListener("click", () => show(i + 1));
    $("[data-prev]").addEventListener("click", () => show(i - 1));
    const hero = view.closest(".hero");
    hero.addEventListener("mouseenter", () => paused = true);
    hero.addEventListener("mouseleave", () => paused = false);
    hero.addEventListener("focusin", () => paused = true);
    hero.addEventListener("focusout", () => paused = false);
    view.addEventListener("click", () => location.href = slides[i].dataset.href);
    view.style.cursor = "pointer";
  }

  /* lightbox */
  const lb = $(".lb");
  let items = [], at = 0;
  const lbImg = lb && $(".lb-stage", lb).insertBefore(document.createElement("img"), $(".lb-stage iframe", lb)), lbFrame = lb && $(".lb-stage iframe", lb);
  const render = () => {
    const it = items[at];
    lbImg.src = it.src; lbImg.alt = it.alt;
    $(".lb-cap", lb).textContent = it.alt;
    $(".lb-count", lb).textContent = `${at + 1} / ${items.length}`;
    document.dispatchEvent(new CustomEvent("lb:at", { detail: at }));
  };
  const openImages = (list, n) => {
    items = list; at = n;
    lb.classList.remove("is-video"); lbFrame.hidden = true; lbImg.hidden = false;
    render(); lb.showModal();
  };
  const step = d => { if (!items.length) return; at = (at + d + items.length) % items.length; render(); };
  if (lb) {
    $(".lb-close", lb).addEventListener("click", () => lb.close());
    $(".lb-next", lb).addEventListener("click", () => step(1));
    $(".lb-prev", lb).addEventListener("click", () => step(-1));
    lb.addEventListener("keydown", e => {
      if (lb.classList.contains("is-video")) return;
      if (e.key === "ArrowLeft") step(1);   /* RTL: left is forward */
      if (e.key === "ArrowRight") step(-1);
    });
    lb.addEventListener("close", () => { lbFrame.src = "about:blank"; items = []; });
    lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb-stage")) lb.close(); });
  }

  /* project gallery */
  const gal = $("[data-gallery]");
  if (gal && lb) {
    const thumbs = $$(".strip a", gal), stage = $(".stage", gal), stImg = $("img", stage);
    const list = thumbs.map(a => ({ src: a.dataset.full, alt: $("img", a).alt }));
    let cur = 0;
    const set = n => {
      cur = n; thumbs.forEach((a, k) => a.toggleAttribute("aria-current", k === n));
      stImg.src = list[n].src; stImg.alt = list[n].alt; stage.href = list[n].src;
    };
    thumbs.forEach((a, k) => a.addEventListener("click", e => { e.preventDefault(); set(k); }));
    stage.addEventListener("click", e => { e.preventDefault(); openImages(list, cur); });
    document.addEventListener("lb:at", e => set(e.detail));
    document.addEventListener("keydown", e => {
      if (lb.open || /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft") set((cur + 1) % list.length);
      if (e.key === "ArrowRight") set((cur - 1 + list.length) % list.length);
    });
  }

  /* youtube */
  $$("[data-yt]").forEach(a => a.addEventListener("click", e => {
    if (!lb) return;
    e.preventDefault();
    lb.classList.add("is-video"); lbImg.hidden = true; lbFrame.hidden = false;
    lbFrame.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0`;
    $(".lb-cap", lb).textContent = $(".m-t", a).textContent;
    lb.showModal();
  }));
})();

/* hide the floating contact dock while a title-block contact cell is on screen */
(() => {
  const dock = document.querySelector(".dock");
  const cells = [...document.querySelectorAll('.tb .act[href^="tel:"], .tb .act[href*="wa.me"]')];
  if (!dock || !cells.length || !("IntersectionObserver" in window)) return;
  const seen = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
    dock.classList.toggle("is-hidden", seen.size > 0);
  });
  cells.forEach(c => io.observe(c));
})();
