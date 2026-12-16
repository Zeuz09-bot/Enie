"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import type { ProductRecord } from "@/lib/catalog";

interface ProductCardProps {
  product: ProductRecord;
}

export function ProductCard({ product }: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(false);

  const primaryImage = [...(product.product_images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  )[0];

  const activeVariants = (product.product_variants ?? []).filter((v) => v.is_active);
  const totalStock = activeVariants.reduce((sum, v) => sum + v.stock_qty, 0);
  const isOutOfStock = totalStock <= 0;

  // Deduplicate color swatches
  const uniqueColors = Array.from(
    new Map(activeVariants.map((v) => [v.color_name, v.color_hex])).entries()
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-card bg-card-light text-ink-dark transition-transform duration-300 md:hover:-translate-y-1">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E5E5E5]">
        {/* Badge top-left */}
        {isOutOfStock ? (
          <span className="absolute left-2.5 top-2.5 z-10 inline-flex h-[18px] items-center rounded-full bg-ink-dark px-2 text-[10px] font-bold uppercase text-ink">
            Sold Out
          </span>
        ) : product.badge === "new" ? (
          <span className="absolute left-2.5 top-2.5 z-10 inline-flex h-[18px] items-center rounded-full bg-badge-new px-2 text-[10px] font-bold uppercase text-ink">
            New
          </span>
        ) : product.badge === "sale" ? (
          <span className="absolute left-2.5 top-2.5 z-10 inline-flex h-[18px] items-center rounded-full bg-badge-sale px-2 text-[10px] font-bold uppercase text-ink">
            Sale
          </span>
        ) : product.badge === "limited" ? (
          <span className="absolute left-2.5 top-2.5 z-10 inline-flex h-[18px] items-center rounded-full bg-accent px-2 text-[10px] font-bold uppercase text-ink-dark">
            Limited
          </span>
        ) : null}

        {/* Wishlist Heart with 44x44px hit target */}
        <button
          type="button"
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          onClick={() => setWishlisted((prev) => !prev)}
          className="absolute right-0.5 top-0.5 z-10 flex h-11 w-11 items-center justify-center"
        >
          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-canvas text-ink transition-transform active:scale-95">
            <Heart
              className={`h-3.5 w-3.5 ${wishlisted ? "fill-accent text-accent" : "text-ink"}`}
              strokeWidth={1.75}
            />
          </span>
        </button>

        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          {primaryImage ? (
            // PLACEHOLDER-friendly img element until Supabase Storage assets are uploaded
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={primaryImage.url}
              alt={primaryImage.alt_text || product.name}
              className="h-full w-full object-cover transition-transform duration-300 md:group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#EAEAEA] to-[#D8D8D8] p-4 text-center transition-transform duration-300 md:group-hover:scale-[1.04]">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-dark">
                PLACEHOLDER
              </span>
              <span className="mt-1 text-xs font-medium text-ink-dark">{product.name}</span>
            </div>
          )}
        </Link>
      </div>

      <div className="flex flex-1 flex-col justify-between p-2.5">
        <div>
          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="line-clamp-1 text-[13px] font-medium text-ink-dark hover:underline">
              {product.name}
            </h3>
          </Link>

          <div className="mt-1 flex items-center gap-1.5">
            <span className="text-[14px] font-bold text-ink-dark">
              &#8358;{product.price_ngn.toLocaleString("en-NG")}
            </span>
            {product.compare_at_price_ngn && product.compare_at_price_ngn > product.price_ngn && (
              <span className="text-[11px] text-muted-dark line-through">
                &#8358;{product.compare_at_price_ngn.toLocaleString("en-NG")}
              </span>
            )}
          </div>

          {uniqueColors.length > 0 && (
            <div className="mt-1.5 flex items-center gap-1">
              {uniqueColors.slice(0, 4).map(([name, hex]) => (
                <span
                  key={name}
                  title={name}
                  className="h-2.5 w-2.5 rounded-full border border-black/20"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className={`mt-2.5 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-full text-[11px] font-semibold transition-all active:scale-[0.97] ${
            isOutOfStock
              ? "cursor-not-allowed bg-black/10 text-muted-dark"
              : "bg-ink-dark text-ink hover:bg-black/85"
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{isOutOfStock ? "Sold Out" : "Select Size"}</span>
        </Link>
      </div>
    </article>
  );
}
