import { useEffect, type RefObject } from "react";
import Lenis from "lenis";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fades/slides in any `.pf-rv` element as it enters the viewport. */
export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".pf-rv, .pf-rvl"));
    if (reducedMotion() || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/** Smooth, inertial scrolling for the whole portfolio. */
export function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.095, wheelMultiplier: 0.95, anchors: true });
    // Lenis keeps its own scroll target, so a plain scrollTo on page change gets undone;
    // jump it to the top whenever we move between portfolio pages.
    const toTop = () => lenis.scrollTo(0, { immediate: true, force: true });
    window.addEventListener("pf:navigate", toTop);
    let id = requestAnimationFrame(function tick(t) {
      lenis.raf(t);
      id = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("pf:navigate", toTop);
      lenis.destroy();
    };
  }, []);
}

/** Loads the portfolio's typefaces only while the portfolio is mounted. */
export function useFonts() {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&display=swap";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);
}

export function useNoIndex() {
  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex,nofollow";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
}

/**
 * Letters marked with [data-l] swell and widen as the pointer nears them.
 * Without a pointer (touch) they breathe in a slow wave instead.
 */
export function useKinetic(ref: RefObject<HTMLElement | null>, range = 340) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const letters = Array.from(root.querySelectorAll<HTMLElement>("[data-l]"));
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = reducedMotion();
    const level = letters.map(() => 0);
    let mx = -1e4;
    let my = -1e4;
    let id = 0;
    let visible = true;

    const paint = (i: number) => {
      const k = level[i];
      letters[i].style.fontVariationSettings = `"wght" ${Math.round(300 + 500 * k)}, "wdth" ${Math.round(78 + 22 * k)}`;
    };

    if (calm) {
      letters.forEach((_, i) => {
        level[i] = 0.4;
        paint(i);
      });
      return;
    }

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };
    const onLeave = () => {
      mx = -1e4;
      my = -1e4;
    };
    const frame = (t: number) => {
      if (visible) {
        letters.forEach((el, i) => {
          let target: number;
          if (fine && mx > -1e3) {
            const r = el.getBoundingClientRect();
            const d = Math.hypot(r.left + r.width / 2 - mx, r.top + r.height / 2 - my);
            target = Math.max(0, 1 - d / range) ** 1.5;
          } else {
            target = ((Math.sin(t / 1100 - i * 0.8) + 1) / 2) * 0.55;
          }
          level[i] += (target - level[i]) * 0.1;
          paint(i);
        });
      }
      id = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root);
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [ref, range]);
}
