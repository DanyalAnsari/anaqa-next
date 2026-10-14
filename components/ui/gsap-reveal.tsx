"use client";

import { useEffect, useRef, type ReactNode } from "react";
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

export function GsapReveal({
  children,
  direction = "up",
  duration = 0.9,
  delay = 0,
  stagger = 0,
  className = "",
  distance = 32,
}: GsapRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let x = 0;
    let y = 0;

    switch (direction) {
      case "up":
        y = distance;
        break;
      case "down":
        y = -distance;
        break;
      case "left":
        x = distance;
        break;
      case "right":
        x = -distance;
        break;
      case "fade":
        break;
    }

    const targets = stagger > 0 ? el.children : el;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        {
          opacity: 0,
          x,
          y,
          willChange: "transform, opacity",
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          duration,
          delay,
          stagger: stagger > 0 ? stagger : undefined,
          ease: "power3.out",
          clearProps: "willChange",
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, [direction, duration, delay, stagger, distance]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export default GsapReveal;
