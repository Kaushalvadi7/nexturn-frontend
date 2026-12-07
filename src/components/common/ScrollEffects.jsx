import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { ScrollSmoother } from "gsap/ScrollSmoother";

const REDUCED = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Site-wide motion layer: staggered scroll reveals + top progress bar.
// It only adds presentational attributes/classes; it never changes content or handlers.
const ScrollEffects = () => {
  const { pathname } = useLocation();
  const barRef = useRef(null);

  // Scroll progress bar
  useEffect(() => {
    let raf;
    const tick = () => {
      const sm = ScrollSmoother.get();
      const y = sm ? sm.scrollTop() : window.scrollY;
      const max = sm ? sm.content()?.scrollHeight - window.innerHeight : document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Reveal-on-scroll
  useEffect(() => {
    if (REDUCED()) return undefined;
    const root = document.getElementById("smooth-content") || document.body;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("fx-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );

    const seen = new WeakSet();
    const tag = (el, delay = 0) => {
      if (seen.has(el) || el.closest("[data-fx-skip]") || el.closest(".reveal-hidden,.reveal-visible")) return;
      seen.add(el);
      el.setAttribute("data-fx", "");
      el.style.setProperty("--fx-d", `${Math.min(delay, 6) * 80}ms`);
      io.observe(el);
    };

    const scan = () => {
      const sections = [...root.querySelectorAll("section")].slice(1); // first section = hero (has its own entrance)
      sections.forEach((sec) => {
        sec.querySelectorAll("h2, h3.ds-h3").forEach((h) => tag(h));
        sec.querySelectorAll(".grid, .flex-wrap").forEach((g) => {
          [...g.children].slice(0, 24).forEach((c, i) => tag(c, i % 6));
        });
        sec.querySelectorAll(":scope > div > p, :scope > div > div > p, img.rounded-2xl").forEach((p) => tag(p));
      });
    };

    scan();
    let t;
    const mo = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(scan, 150); // pick up content that arrives after API calls
    });
    mo.observe(root, { childList: true, subtree: true });
    // Safety net: never leave anything hidden if observers misbehave
    const safety = setTimeout(() => {
      root.querySelectorAll("[data-fx]:not(.fx-in)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("fx-in");
      });
    }, 1800);

    return () => {
      io.disconnect();
      mo.disconnect();
      clearTimeout(t);
      clearTimeout(safety);
    };
  }, [pathname]);

  return <div ref={barRef} className="scroll-progress" aria-hidden="true" />;
};

export default ScrollEffects;
