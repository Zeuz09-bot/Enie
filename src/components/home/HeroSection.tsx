"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { HERO_COPY } from "@/lib/constants";

const SLIDES = [
  {
    id: 0,
    label: HERO_COPY.label,
    line1: HERO_COPY.headlineLine1,
    brushWord: HERO_COPY.headlineBrushWord,
    subline: HERO_COPY.subline,
    ctaHref: "/shop",
  },
  {
    id: 1,
    label: "FOR HIM AND FOR HER",
    line1: "EVERYDAY",
    brushWord: "HOPE",
    subline: "Casual pieces for men and women, designed to feel like you.",
    ctaHref: "/shop?gender=women",
  },
] as const;

export function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[activeSlide];

  return (
    <section
      aria-label="Featured collection"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative -mt-[66px] overflow-hidden bg-canvas pt-[66px] md:h-[415px]"
    >
      {/* Subtle concrete grain & diagonal accent stripes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_45%,rgba(255,255,255,0.05),transparent_55%)]"
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-full w-2/3 opacity-15"
        viewBox="0 0 800 415"
        preserveAspectRatio="none"
      >
        <g fill="#F5B700">
          <polygon points="360,0 410,0 260,415 210,415" />
          <polygon points="450,0 485,0 335,415 300,415" />
          <polygon points="530,0 555,0 405,415 380,415" />
        </g>
      </svg>

      <div className="relative mx-auto flex h-full max-w-container flex-col justify-between px-4 pt-6 md:flex-row md:items-end md:pt-0 lg:px-0">
        {/* Left Column: Text & CTA */}
        <div className="z-10 flex flex-col justify-center pb-6 md:h-full md:pb-8">
          <p className="bg-gradient-to-r from-ink to-accent bg-clip-text text-[11px] font-medium uppercase tracking-[0.5em] text-transparent">
            {slide.label}
          </p>

          <h1 className="mt-2 text-[40px] font-extrabold uppercase italic leading-[0.95] text-ink md:text-[64px]">
            <span className="block">{slide.line1}</span>
            <span className="-mt-1 block not-italic">
              <svg
                role="img"
                aria-label={slide.brushWord}
                viewBox="0 0 420 115"
                className="h-[64px] w-auto overflow-visible md:h-[104px]"
              >
                <defs>
                  <filter id="brush-rough">
                    <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise" />
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" />
                  </filter>
                </defs>
                <text
                  x="0"
                  y="92"
                  fill="#F5B700"
                  filter="url(#brush-rough)"
                  style={{
                    fontFamily: "var(--font-poppins), sans-serif",
                    fontWeight: 800,
                    fontStyle: "italic",
                    fontSize: "102px",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {slide.brushWord}
                </text>
              </svg>
            </span>
          </h1>

          <p className="mt-3 max-w-[300px] text-[15px] leading-[1.5] text-ink md:mt-2 md:text-[17px]">
            {slide.subline}
          </p>

          <div className="mt-[18px] flex items-center gap-4">
            <Link
              href={slide.ctaHref}
              className="group inline-flex h-[34px] min-w-[121px] items-center justify-center gap-2 rounded-full bg-accent px-4 text-[14px] font-semibold text-ink-dark transition-all hover:bg-accent-hover active:scale-[0.97]"
            >
              <span>{HERO_COPY.ctaLabel}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                strokeWidth={2}
              />
            </Link>
          </div>
        </div>

        {/* Center-Right: Gold Hatched Circle + PLACEHOLDER Cutout Group */}
        <div className="relative flex items-end justify-center md:h-full md:w-[540px]">
          {/* Gold Circle with Diagonal Hatch Lines */}
          <svg
            aria-hidden="true"
            viewBox="0 0 360 360"
            className="h-[240px] w-[240px] md:mb-[-20px] md:h-[340px] md:w-[340px]"
          >
            <defs>
              <pattern
                id="gold-hatch"
                width="10"
                height="10"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <line x1="0" y1="0" x2="0" y2="10" stroke="#0B0B0B" strokeWidth="3" strokeOpacity="0.35" />
              </pattern>
            </defs>
            <circle cx="180" cy="180" r="170" fill="#F5B700" />
            <path d="M235,20 A170,170 0 0,1 235,340 Z" fill="url(#gold-hatch)" />
          </svg>

          {/* Model Cutout Group (transparent WebP copies, originals untouched) */}
          <div className="pointer-events-none absolute bottom-0 left-1/2 flex h-[285px] w-[350px] -translate-x-1/2 items-end justify-center md:h-[395px] md:w-[540px]">
            {/* Left: Female model wearing ENIÈ Beyond Ordinary Ribbed Tank Top */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/hero-female-tank.webp"
              alt="Model wearing ENIÈ Beyond Ordinary Ribbed Tank Top"
              className="relative z-10 -mr-10 h-[78%] w-auto select-none object-contain object-bottom drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)] md:-mr-16 md:h-[82%]"
            />
            {/* Center: Male model wearing ENIÈ Beyond Ordinary Black T-Shirt */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/hero-male-black-tee.webp"
              alt="Model wearing ENIÈ Beyond Ordinary T-Shirt in Black"
              className="relative z-20 h-[96%] w-auto select-none object-contain object-bottom drop-shadow-[0_14px_28px_rgba(0,0,0,0.55)] md:h-[100%]"
            />
            {/* Right: Female model wearing ENIÈ Beyond Ordinary Black T-Shirt */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/hero-female-black-tee.webp"
              alt="Model wearing ENIÈ Beyond Ordinary T-Shirt in Black"
              className="relative z-10 -ml-12 h-[78%] w-auto select-none object-contain object-bottom drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)] md:-ml-20 md:h-[82%]"
            />
          </div>
        </div>

        {/* Far Right: Rotated Script Tagline + Slider Controls */}
        <div className="flex items-center justify-between pb-4 md:h-full md:w-[150px] md:flex-col md:items-end md:justify-between md:pb-5 md:pt-14">
          <div className="font-script -rotate-12 text-left text-[22px] leading-[1.05] md:text-right md:text-[28px]">
            <span className="block text-ink">{HERO_COPY.scriptTagline[0]}</span>
            <span className="block text-ink">{HERO_COPY.scriptTagline[1]}</span>
            <span className="relative inline-block text-accent">
              {HERO_COPY.scriptTagline[2]}
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-accent"
              />
            </span>
          </div>

          <div className="flex items-center gap-2.5" aria-label="Hero slide controls">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setActiveSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
              className="flex h-8 w-8 items-center justify-center text-ink transition-colors hover:text-accent"
            >
              <ChevronLeft className="h-[18px] w-[18px] md:hidden" strokeWidth={1.75} />
              <ArrowLeft className="hidden h-[18px] w-[18px] md:block" strokeWidth={1.75} />
            </button>
            <div className="flex items-center gap-1.5">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`rounded-full transition-all ${
                    activeSlide === idx ? "h-2.5 w-2.5 bg-accent" : "h-2 w-2 bg-white/40"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setActiveSlide((prev) => (prev + 1) % SLIDES.length)}
              className="flex h-8 w-8 items-center justify-center text-ink transition-colors hover:text-accent"
            >
              <ChevronRight className="h-[18px] w-[18px] md:hidden" strokeWidth={1.75} />
              <ArrowRight className="hidden h-[18px] w-[18px] md:block" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
