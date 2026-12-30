"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Subtle pointer-aware 3D tilt wrapper for cards.
 * Active strictly on hover-capable fine pointers and disabled under reduced motion.
 * Always nest INSIDE <Reveal> so transforms never collide.
 */
export default function TiltCard({
  children,
  maxRotate = 3.5,
  glare = false,
  className = "",
}) {
  const cardRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const canTilt = () => {
    if (prefersReducedMotion || typeof window === "undefined") return false;
    return window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
  };

  const handlePointerMove = (e) => {
    if (e.pointerType !== "mouse" || !canTilt()) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 2 * maxRotate;
    const rx = (0.5 - py) * 2 * maxRotate;

    setTilt({
      rx,
      ry,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    if (tilt.active) {
      setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
    }
  };

  const transformStyle =
    !prefersReducedMotion && tilt.active
      ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
      : undefined;

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: transformStyle,
        transition: tilt.active
          ? "transform 120ms cubic-bezier(.22, 1, .36, 1)"
          : "transform 350ms cubic-bezier(.22, 1, .36, 1)",
      }}
      className={`relative ${className}`}
    >
      {children}
      {glare && tilt.active && !prefersReducedMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-card overflow-hidden"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.18), transparent 60%)`,
          }}
        />
      )}
    </div>
  );
}
