"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";

interface GsapRevealProps {
  children: ReactNode;
  direction?: "up" | "down" | "left" | "right" | "fade";
  duration?: number;
  delay?: number;
  stagger?: number;
  className?: string;
  distance?: number;
}

const OFFSETS = {
  up: [0, 1],
  down: [0, -1],
  left: [1, 0],
  right: [-1, 0],
  fade: [0, 0],
} as const;

/** Reveals children once when they scroll into view. No-ops under reduced motion. */
export function GsapReveal({
  children,
  direction = "up",
  duration = 0.9,
  delay = 0,
  stagger = 0,
  className = "",
  distance = 24,
}: GsapRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const [dx, dy] = OFFSETS[direction];
    const targets = stagger > 0 ? Array.from(el.children) : [el];
    gsap.set(targets, { opacity: 0, x: dx * distance, y: dy * distance });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        gsap.to(targets, {
          opacity: 1,
          x: 0,
          y: 0,
          duration,
          delay,
          stagger: stagger || undefined,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      gsap.killTweensOf(targets);
      gsap.set(targets, { clearProps: "transform,opacity" });
    };
  }, [direction, duration, delay, stagger, distance]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export default GsapReveal;
