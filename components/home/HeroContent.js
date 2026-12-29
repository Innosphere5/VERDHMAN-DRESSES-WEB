"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Truck, Pause, Play } from "lucide-react";
import { heroContent } from "@/data/heroContent";
import { HERO_INTERVAL_MS } from "@/lib/config";
import { cn } from "@/lib/cn";

const EASE = [0.22, 1, 0.36, 1];

export default function HeroContent({
  currentSlide,
  totalSlides,
  onSelectSlide,
  isPaused = false,
  isAutoplayActive = false,
  onTogglePause,
}) {
  return (
    <div className="relative z-30 mx-auto w-full max-w-[1280px] px-4 md:px-6 lg:px-10 py-10 md:py-20 pointer-events-none">
      <div className="max-w-2xl space-y-4 pointer-events-auto text-center md:text-left mx-auto md:mx-0">
        {/* Eyebrow Badge */}
        <motion.div
          className="inline-block"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0, ease: EASE }}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-black/60 backdrop-blur-md border border-white/20 text-[10px] md:text-xs font-bold tracking-widest uppercase text-white shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-brand" aria-hidden="true" />
            {heroContent.eyebrow}
          </span>
        </motion.div>

        {/* Headline: position-only entrance so it is visible immediately */}
        <h1 className="text-[clamp(1.75rem,4.2vw,3.25rem)] text-white leading-[1.12] tracking-tight">
          <motion.span
            className="block font-bold"
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
          >
            {heroContent.headlineLine1}
          </motion.span>
          <motion.span
            className="block font-normal italic text-white/95 mt-0.5"
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.45, delay: 0.16, ease: EASE }}
          >
            {heroContent.headlineLine2}
          </motion.span>
        </h1>

        {/* Subline with Red Truck Icon */}
        <motion.div
          className="flex items-center justify-center md:justify-start gap-2 text-xs md:text-sm text-white/90"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24, ease: EASE }}
        >
          <Truck
            size={18}
            className="text-brand shrink-0"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          <span className="leading-relaxed">{heroContent.subline}</span>
        </motion.div>

        {/* Action Buttons: SHOP COLLECTION (red) and FIND YOUR SCHOOL (white) */}
        <motion.div
          className="pt-2 flex flex-row items-center justify-center md:justify-start gap-3 w-full [&>*]:flex-1 md:[&>*]:flex-initial"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.32, ease: EASE }}
        >
          <Link
            href={heroContent.primaryCta.href}
            className="motion-btn inline-flex items-center justify-center px-6 py-2.5 md:py-3 rounded-btn bg-brand text-white font-bold text-xs md:text-sm uppercase tracking-wider hover:bg-brand-dark shadow-md text-center whitespace-nowrap"
          >
            {heroContent.primaryCta.label}
          </Link>
          <Link
            href={heroContent.secondaryCta.href}
            className="motion-btn inline-flex items-center justify-center px-6 py-2.5 md:py-3 rounded-btn bg-surface text-ink font-bold text-xs md:text-sm uppercase tracking-wider hover:bg-tile shadow-md border border-line text-center whitespace-nowrap"
          >
            {heroContent.secondaryCta.label}
          </Link>
        </motion.div>

        {/* Dots Indicator with timed progress fill + Pause/Play button */}
        <div className="pt-6 flex items-center justify-center md:justify-start gap-3">
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Hero slide selection"
          >
            {Array.from({ length: totalSlides }).map((_, idx) => {
              const isActive = currentSlide === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  aria-current={isActive ? "true" : undefined}
                  aria-selected={isActive}
                  role="tab"
                  className={cn(
                    "relative h-2 rounded-pill overflow-hidden transition-[width,background-color] duration-[250ms]",
                    isActive
                      ? "w-8 bg-white/35 shadow-sm"
                      : "w-2.5 bg-white/40 hover:bg-white/70"
                  )}
                >
                  {isActive &&
                    (isAutoplayActive ? (
                      <motion.span
                        key={`${currentSlide}-play`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: HERO_INTERVAL_MS / 1000,
                          ease: "linear",
                        }}
                        style={{ originX: 0 }}
                        className="absolute inset-0 bg-white/95 rounded-pill"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className="absolute inset-0 bg-white/90 rounded-pill"
                        aria-hidden="true"
                      />
                    ))}
                </button>
              );
            })}
          </div>

          {onTogglePause && (
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={isPaused ? "Play slideshow" : "Pause slideshow"}
              aria-pressed={isPaused}
              className="motion-btn inline-flex items-center justify-center w-6 h-6 rounded-full bg-black/45 hover:bg-black/75 border border-white/25 text-white/90 hover:text-white"
            >
              {isPaused ? (
                <Play size={11} className="fill-current ml-0.5" aria-hidden="true" />
              ) : (
                <Pause size={11} className="fill-current" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
