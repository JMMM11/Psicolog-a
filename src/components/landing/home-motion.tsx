"use client";

import { useEffect } from "react";

export function HomeMotion() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        if (motion.matches) target.setAttribute("data-entered", "");
        observer.unobserve(target);
      }
    });

    // El contenido que ya se ve al hidratar la página no debe parpadear.
    document.querySelectorAll("[data-landing-reveal]").forEach((element) => {
      if (element.getBoundingClientRect().top >= window.innerHeight) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  return null;
}
