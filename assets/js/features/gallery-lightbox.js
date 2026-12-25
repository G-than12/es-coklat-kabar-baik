// Interactive Gallery Lightbox (keyboard & click navigation)
(function () {
  AppUtils.onReady(() => {
    const cards = Array.from(document.querySelectorAll(".kartu-galeri[data-lightbox]"));
    const lightbox = document.getElementById("lightboxGaleri");
    const lbImg = document.getElementById("gambarLightbox");
    const lbCaption = document.getElementById("captionLightbox");
    const lbClose = document.getElementById("tutupLightbox");
    const lbPrev = document.getElementById("prevLightbox");
    const lbNext = document.getElementById("nextLightbox");
    if (!cards.length || !lightbox || !lbImg) return;

    let currentIndex = 0;

    function open(index) {
      currentIndex = (index + cards.length) % cards.length;
      const card = cards[currentIndex];
      const img = card.querySelector("img");
      lbImg.src = img ? img.src : "";
      lbImg.alt = img ? img.alt : "";
      if (lbCaption) lbCaption.textContent = card.getAttribute("data-caption") || "";
      lightbox.classList.add("buka");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function close() {
      lightbox.classList.remove("buka");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    cards.forEach((card, idx) => {
      card.addEventListener("click", () => open(idx));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open(idx);
        }
      });
    });

    if (lbClose) lbClose.addEventListener("click", close);
    if (lbPrev) lbPrev.addEventListener("click", () => open(currentIndex - 1));
    if (lbNext) lbNext.addEventListener("click", () => open(currentIndex + 1));

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) close();
    });

    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("buka")) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") open(currentIndex - 1);
      if (event.key === "ArrowRight") open(currentIndex + 1);
    });
  });
})();
