"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { heroSlides } from "@/data/heroSlides";
import HeroContent from "./HeroContent";
import { HERO_INTERVAL_MS } from "@/lib/config";

export default function HeroSlideshow() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const totalSlides = heroSlides.length;
  const activeSlide = heroSlides[currentSlide];
  const isPaused = isInteracting || isManualPaused || isTabHidden;
  const touchStartX = useRef(null);
  const touchEndX = useRef(null);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    const handleVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Auto-advance timer (disabled when paused or under reduced motion)
  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const t = setTimeout(nextSlide, HERO_INTERVAL_MS);
    return () => clearTimeout(t);
  }, [currentSlide, isPaused, prefersReducedMotion, nextSlide]);

  // Touch swipe support
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 50) {
      nextSlide();
    } else if (diff < -50) {
      prevSlide();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <section
      className="relative w-full bg-ink text-white overflow-hidden min-h-[520px] md:min-h-[520px] flex items-center group"
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocusCapture={() => setIsInteracting(true)}
      onBlurCapture={() => setIsInteracting(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-label="Official School Uniforms Hero Slideshow"
      aria-roledescription="carousel"
    >
      {/* Background Crossfade + Slow Zoom Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0, scale: 1 }}
            animate={{
              opacity: 1,
              scale: prefersReducedMotion || isPaused ? 1 : 1.05,
            }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: HERO_INTERVAL_MS / 1000, ease: "linear" },
            }}
            className="absolute inset-0 w-full h-full"
            role="group"
            aria-roledescription="slide"
            aria-label={`${activeSlide.title} (${currentSlide + 1} of ${totalSlides})`}
          >
            <Image
              src={activeSlide.src}
              alt={activeSlide.alt}
              fill
              priority={currentSlide === 0}
              className="object-cover object-center"
              sizes="100vw"
            />
          </motion.div>
        </AnimatePresence>

        {/* Dark gradient overlay for WCAG AA contrast (≥ 4.5:1 on white text) */}
        <div
          className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-r from-black/85 via-black/60 to-black/40"
          aria-hidden="true"
        />
      </div>

      {/* Manual Navigation Arrows (Hover / Focusable) */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous hero slide"
        className="motion-btn absolute left-3 md:left-6 z-30 p-2 md:p-3 rounded-full bg-black/40 hover:bg-black/75 text-white/80 hover:text-white backdrop-blur-sm border border-white/20 opacity-0 group-hover:opacity-100 focus:opacity-100"
      >
        <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next hero slide"
        className="motion-btn absolute right-3 md:right-6 z-30 p-2 md:p-3 rounded-full bg-black/40 hover:bg-black/75 text-white/80 hover:text-white backdrop-blur-sm border border-white/20 opacity-0 group-hover:opacity-100 focus:opacity-100"
      >
        <ChevronRight className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
      </button>

      {/* Dedicated Single HeroContent Layer */}
      <HeroContent
        currentSlide={currentSlide}
        totalSlides={totalSlides}
        onSelectSlide={setCurrentSlide}
        isPaused={isManualPaused}
        isAutoplayActive={!isPaused && !prefersReducedMotion}
        onTogglePause={() => setIsManualPaused((prev) => !prev)}
      />
    </section>
  );
}
