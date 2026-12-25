import { useEffect, useState } from "react";

export function useScrollMetrics() {
  const [scrollY, setScrollY] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function handleScroll() {
      const top = window.scrollY || document.documentElement.scrollTop;
      const height =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      setScrollY(top);
      setProgress(height > 0 ? Math.min(100, (top / height) * 100) : 0);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return {
    scrollY,
    progress,
    isShrunk: scrollY > 20,
    showBackToTop: scrollY > 480,
  };
}

export function useRevealOnScroll(dependencyKey: string) {
  useEffect(() => {
    const items = document.querySelectorAll(".reveal");
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("terlihat"));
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

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [dependencyKey]);
}

export function useScrollSpy(sectionIds: string[], enabled: boolean) {
  const [activeId, setActiveId] = useState(sectionIds[0] || "");

  useEffect(() => {
    if (!enabled) {
      setActiveId("");
      return;
    }

    function handleScroll() {
      const pos = window.scrollY + 180;
      let current = sectionIds[0] || "";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= pos) current = id;
      }
      setActiveId(current);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sectionIds, enabled]);

  return activeId;
}
