import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProductRecord } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";

interface LatestDropsSectionProps {
  products: ProductRecord[];
}

export function LatestDropsSection({ products }: LatestDropsSectionProps) {
  return (
    <section className="mt-[30px] pb-16">
      <div className="mx-auto max-w-container px-4 lg:px-0">
        {/* Section Header */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="block h-[2px] w-4 bg-accent" aria-hidden="true" />
            <h2 className="mt-1.5 text-[20px] font-semibold leading-tight text-ink">
              Latest Drops
            </h2>
            <p className="mt-0.5 text-[11px] text-muted">
              Be the first to wear the new collection
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex h-[28px] shrink-0 items-center gap-1.5 rounded-full border border-white/40 px-3 text-[11px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            <span>View All Products</span>
            <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
          </Link>
        </div>

        {/* Balanced responsive grid */}
        {products.length === 0 ? (
          <div className="mt-4 rounded-card border border-border bg-surface p-8 text-center text-sm text-muted">
            New drops are being prepared. Check back shortly or message us on WhatsApp.
          </div>
        ) : (
          <div
            className={`mt-4 grid gap-[14px] ${
              products.length <= 2
                ? "grid-cols-2 md:max-w-xl"
                : products.length <= 4
                  ? "grid-cols-2 md:grid-cols-4"
                  : "grid-cols-2 md:grid-cols-3 lg:grid-cols-6"
            }`}
          >
            {products.slice(0, 6).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
