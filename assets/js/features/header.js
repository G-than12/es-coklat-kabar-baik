// Header scroll state, scroll progress, active nav (scrollspy), back-to-top & reveal
(function () {
  AppUtils.onReady(() => {
    const header = document.getElementById("headerUtama");
    const progressBar = document.getElementById("progressScroll");
    const btnTop = document.getElementById("tombolKeAtas");
    const navLinks = Array.from(document.querySelectorAll(".tautan-nav[href^='#']"));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;

      if (header) header.classList.toggle("header-menyusut", scrollTop > 20);
      if (progressBar) {
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        progressBar.style.width = `${pct}%`;
      }
      if (btnTop) btnTop.classList.toggle("tampil", scrollTop > 480);

      if (sections.length) {
        const pos = scrollTop + 180;
        let currentId = sections[0].id;
        for (const sec of sections) {
          if (sec.offsetTop <= pos) currentId = sec.id;
        }
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href").slice(1) === currentId);
        });
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (btnTop) {
      btnTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Auto-close mobile nav on link click
    const navCollapse = document.getElementById("navigasiUtama");
    if (navCollapse && window.bootstrap) {
      navLinks.forEach((link) => {
        link.addEventListener("click", () => {
          if (navCollapse.classList.contains("show")) {
            bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
          }
        });
      });
    }

    // Scroll reveal halus
    const revealItems = document.querySelectorAll(".reveal");
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("terlihat"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("terlihat");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealItems.forEach((el) => observer.observe(el));
  });
})();
