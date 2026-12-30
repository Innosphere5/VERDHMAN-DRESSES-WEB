"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { schools } from "@/data/schools";

/**
 * Unique typographic brand styling per partner school so each lockup
 * reads like a real institutional identity mark (inspired by navkaragencies.in's
 * bottom-of-hero brand strip, tailored to Vardhman's warm light palette).
 */
const BRAND_STYLES = {
  "greenfield-public": {
    label: "GREENFIELD",
    sub: "PUBLIC SCHOOL",
    cls: "font-extrabold tracking-[0.06em] text-[16px] md:text-[18.5px]",
  },
  "st-marys-convent": {
    label: "St. Mary’s",
    sub: "CONVENT",
    cls: "font-bold italic tracking-[-0.01em] text-[18px] md:text-[20.5px]",
  },
  "dav-public": {
    label: "D·A·V",
    sub: "SR. SEC. SCHOOL",
    cls: "font-black tracking-[0.14em] text-[16px] md:text-[18.5px]",
  },
  "sacred-heart": {
    label: "SACRED HEART",
    sub: "ICSE · CONVENT",
    cls: "font-bold tracking-[0.07em] text-[15px] md:text-[17px]",
  },
  "delhi-public-school": {
    label: "DPS",
    sub: "DELHI PUBLIC",
    cls: "font-black tracking-[0.18em] text-[18px] md:text-[20.5px]",
  },
  "kundan-vidya-mandir": {
    label: "K·V·M",
    sub: "VIDYA MANDIR",
    cls: "font-extrabold tracking-[0.12em] text-[16px] md:text-[18.5px]",
  },
  "modern-day-public": {
    label: "ModernDay",
    sub: "PUBLIC SCHOOL",
    cls: "font-bold tracking-[-0.03em] text-[17px] md:text-[19.5px]",
  },
  "oakridge-international": {
    label: "OAKRIDGE",
    sub: "INTERNATIONAL",
    cls: "font-bold tracking-[0.14em] text-[15px] md:text-[17px]",
  },
  "cambridge-world-school": {
    label: "CAMBRIDGE",
    sub: "WORLD · IGCSE",
    cls: "font-bold tracking-[0.1em] text-[15.5px] md:text-[17.5px]",
  },
};

function SchoolBrandItem({ school }) {
  const brand = BRAND_STYLES[school.slug] || {
    label: school.shortName || school.name,
    sub: school.board,
    cls: "font-bold tracking-[0.08em] text-[16px]",
  };
  const primaryColor = school.uniformColors?.[0] || "#B30000";
  const accentColor = school.uniformColors?.[2] || school.uniformColors?.[0] || "#B30000";

  return (
    <Link
      href={`/schools/${school.slug}`}
      className="group inline-flex items-center gap-2.5 md:gap-3 px-4 md:px-6 py-2 rounded-pill shrink-0 text-ink hover:text-brand transition-all duration-300 hover:scale-[1.03] focus-visible:outline-none"
      aria-label={`View ${school.name} official uniform kit`}
    >
      <span className="relative inline-flex items-center justify-center min-w-[32px] md:min-w-[34px] h-8 px-1.5 rounded-[7px] border border-brand-line bg-brand-tint/50 text-[10.5px] font-black tracking-tight text-brand shadow-xs transition-all duration-300 group-hover:scale-105 group-hover:bg-brand group-hover:border-brand group-hover:text-white">
        {school.monogram}
      </span>

      <span className="flex flex-col leading-none">
        <span className={`whitespace-nowrap ${brand.cls}`}>{brand.label}</span>
        <span className="mt-0.5 text-[9px] md:text-[9.5px] font-semibold tracking-[0.14em] uppercase text-body/80 group-hover:text-brand transition-colors duration-300 whitespace-nowrap">
          {brand.sub}
        </span>
      </span>

      <span
        aria-hidden="true"
        className="inline-flex items-center gap-1 ml-0.5 transition-transform duration-300 group-hover:scale-110"
      >
        <span
          className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ring-1 ring-black/15"
          style={{ backgroundColor: primaryColor }}
        />
        <span
          className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ring-1 ring-black/15"
          style={{ backgroundColor: accentColor }}
        />
      </span>

      <span
        aria-hidden="true"
        className="ml-3 md:ml-5 w-1.5 h-1.5 rounded-full bg-brand/25"
      />
    </Link>
  );
}

function SchoolMarqueeRow({
  items,
  speed = 16,
  direction = "ltr",
  paused = false,
  ariaLabel,
}) {
  const groupRef = useRef(null);
  const [duration, setDuration] = useState(44);

  // Repeat 2x per half so ultra-wide 2560px displays stay 100% seamless
  const repeated = useMemo(() => [...items, ...items], [items]);

  useEffect(() => {
    const el = groupRef.current;
    if (!el || typeof window === "undefined") return undefined;

    const update = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0 && speed > 0) {
        setDuration(width / speed);
      }
    };

    update();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [speed, repeated.length]);

  return (
    <div
      className={`vsu-schools-marquee overflow-hidden w-full${paused ? " vsu-schools-marquee-paused" : ""}`}
      aria-label={ariaLabel}
      style={{ "--vsu-schools-duration": `${duration.toFixed(2)}s` }}
    >
      <div
        className={`vsu-schools-track flex flex-row flex-nowrap w-max${direction === "rtl" ? " vsu-schools-track-rtl" : ""}`}
      >
        <div
          ref={groupRef}
          className="flex flex-row flex-nowrap items-center shrink-0"
        >
          {repeated.map((school, idx) => (
            <SchoolBrandItem key={`a-${school.id}-${idx}`} school={school} />
          ))}
        </div>

        <div
          className="vsu-schools-duplicate flex flex-row flex-nowrap items-center shrink-0"
          aria-hidden="true"
        >
          {repeated.map((school, idx) => (
            <SchoolBrandItem key={`b-${school.id}-${idx}`} school={school} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PartnerSchoolsMarquee() {
  const sectionRef = useRef(null);
  const [isInView, setIsInView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(false);

  // Staggered second row so both left-to-right strips feel balanced & organic
  const row1 = useMemo(() => schools, []);
  const row2 = useMemo(() => [...schools.slice(4), ...schools.slice(0, 4)], []);

  useEffect(() => {
    const onVis = () => setIsTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setIsInView(entry.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isPaused = !isInView || isTabHidden;

  return (
    <section
      ref={sectionRef}
      aria-label="Official partner schools"
      className="relative w-full bg-surface border-b border-line py-4 md:py-5 overflow-hidden"
    >
      {/* Prominent heritage header */}
      <div className="mx-auto max-w-[1280px] px-4 md:px-6 lg:px-10 mb-3 flex items-center justify-center gap-3">
        <span className="h-[1.5px] w-8 md:w-10 bg-brand/50 rounded-full" aria-hidden="true" />
        <p className="text-[11px] md:text-[12px] font-bold uppercase tracking-[0.2em] text-ink flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-brand" aria-hidden="true" />
          Official Uniform Partner · 84+ Institutions
        </p>
        <span className="h-[1.5px] w-8 md:w-10 bg-brand/50 rounded-full" aria-hidden="true" />
      </div>

      {/* Opposing Dual Brand Marquee Rows: Top Left→Right, Bottom Right→Left */}
      <div className="space-y-2 md:space-y-2.5">
        <SchoolMarqueeRow
          items={row1}
          speed={30}
          direction="ltr"
          paused={isPaused}
          ariaLabel="Partner schools marquee row 1 (left to right)"
        />
        <SchoolMarqueeRow
          items={row2}
          speed={26}
          direction="rtl"
          paused={isPaused}
          ariaLabel="Partner schools marquee row 2 (right to left)"
        />
      </div>
    </section>
  );
}
