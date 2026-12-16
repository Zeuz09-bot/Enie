import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function OurStoryPage() {
  return (
    <div className="mx-auto max-w-container px-4 py-12 lg:px-0">
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="aspect-[4/5] w-full overflow-hidden rounded-card border border-border bg-surface p-6 text-center flex flex-col items-center justify-center">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-accent">
              PLACEHOLDER
            </span>
            <p className="mt-2 text-sm text-muted">Founder &amp; Lookbook Portrait</p>
          </div>
        </div>

        <div className="md:col-span-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-accent">
            Our Story
          </p>
          <h1 className="mt-2 text-4xl font-extrabold uppercase italic leading-tight text-ink md:text-5xl">
            Bright and Real
          </h1>

          <div className="mt-6 space-y-4 text-base leading-relaxed text-ink/90">
            <p>
              I am a survivor, a dreamer, and someone who has loved fashion for as long as I can
              remember.
            </p>
            <p>
              Life has not always been easy. I went through struggles that were frightening and
              tested me in every way. Through all of it, fashion and creating kept me going. It was
              my safe place and my way of holding on to hope.
            </p>
            <p>
              Today I want to share my style, my ideas, and the way I see the world with you. I am
              turning everything I have been through into something bright and real.
            </p>
            <p>
              Every piece is made for men and women who want to feel like themselves, every day.
            </p>
            <p className="font-semibold text-accent">Thank you for being part of this.</p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-xs font-semibold uppercase tracking-wider text-ink-dark hover:bg-accent-hover"
            >
              <span>Explore Collection</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center rounded-full border border-border bg-surface px-6 text-xs font-semibold uppercase tracking-wider text-ink hover:border-accent"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
