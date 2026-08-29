"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

// Site-wide inertia smooth-scroll — replaces native scroll-behavior:smooth
// (removed from globals.css) so wheel/touch/anchor scrolling all share the
// same eased, "futuristic" feel instead of the browser's default jump/step.
export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 0.7,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    function raf(time: number) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    }
    let frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lenis keeps its own virtual scroll offset and eases toward it — left
  // alone, that fights Next's router-driven scroll-to-top on navigation
  // (the old offset keeps pulling the page back down), which is what read
  // as "delay" switching pages even after wheel-scroll itself felt fine.
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}
