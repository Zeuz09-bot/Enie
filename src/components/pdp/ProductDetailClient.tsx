"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, MessageCircle, ShoppingBag } from "lucide-react";
import type { ProductRecord } from "@/lib/catalog";
import { BRAND } from "@/lib/constants";
import { useCart } from "@/context/CartContext";
import { SizeGuideModal } from "@/components/pdp/SizeGuideModal";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export function ProductDetailClient({ product }: { product: ProductRecord }) {
  const { addItem } = useCart();

  const images = useMemo(
    () => [...(product.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    [product.product_images]
  );

  const activeVariants = useMemo(
    () => (product.product_variants ?? []).filter((v) => v.is_active),
    [product.product_variants]
  );

  const colors = useMemo(
    () => Array.from(new Map(activeVariants.map((v) => [v.color_name, v.color_hex])).entries()),
    [activeVariants]
  );

  const [selectedColor, setSelectedColor] = useState(colors[0]?.[0] ?? "");
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const variantsForColor = useMemo(
    () => activeVariants.filter((v) => v.color_name === selectedColor),
    [activeVariants, selectedColor]
  );

  const firstInStockVariant = variantsForColor.find((v) => v.stock_qty > 0) ?? variantsForColor[0];
  const [selectedSize, setSelectedSize] = useState(firstInStockVariant?.size ?? "M");

  const currentVariant =
    variantsForColor.find((v) => v.size === selectedSize) ?? firstInStockVariant;

  const isOutOfStock = !currentVariant || currentVariant.stock_qty <= 0;

  const handleAddToBag = () => {
    if (!currentVariant || isOutOfStock) return;
    addItem({
      variantId: currentVariant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      size: currentVariant.size,
      color: currentVariant.color_name,
      unitPriceNgn: product.price_ngn,
      imageUrl: images[0]?.url,
      maxStock: currentVariant.stock_qty,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const quickWhatsAppText = encodeURIComponent(
    `Hello ENIE, I would like to ask about ${product.name} (${selectedColor}, Size ${selectedSize}) priced at NGN ${product.price_ngn.toLocaleString("en-NG")}.`
  );

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
      {/* Gallery */}
      <div>
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-card border border-border bg-surface">
          {images[selectedImageIdx] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={images[selectedImageIdx].url}
              alt={images[selectedImageIdx].alt_text || product.name}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#181818] p-6 text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">
                PLACEHOLDER
              </span>
              <span className="mt-2 text-base font-semibold text-ink">{product.name}</span>
            </div>
          )}
        </div>

        {images.length > 1 && (
          <div className="mt-3 grid grid-cols-4 gap-2.5">
            {images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                className={`aspect-[4/5] overflow-hidden rounded-[8px] border ${
                  selectedImageIdx === idx ? "border-accent" : "border-border"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={img.alt_text || `${product.name} view ${idx + 1}`}
                  className="h-full w-full object-cover object-top"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
          {product.categories?.name ?? product.gender}
        </span>

        <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight text-ink">
          {product.name}
        </h1>

        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-2xl font-bold text-ink">
            &#8358;{product.price_ngn.toLocaleString("en-NG")}
          </span>
          {product.compare_at_price_ngn && product.compare_at_price_ngn > product.price_ngn && (
            <span className="text-sm text-muted line-through">
              &#8358;{product.compare_at_price_ngn.toLocaleString("en-NG")}
            </span>
          )}
        </div>

        <p className="mt-2 text-xs text-muted">
          {isOutOfStock
            ? "Currently out of stock in this selection."
            : `In stock (${currentVariant.stock_qty} available).`}
        </p>

        {/* Color Selector */}
        {colors.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-muted">Color</span>
              <span className="text-ink">{selectedColor}</span>
            </div>
            <div className="mt-2.5 flex items-center gap-2.5">
              {colors.map(([name, hex]) => (
                <button
                  key={name}
                  type="button"
                  aria-label={`Select color ${name}`}
                  onClick={() => setSelectedColor(name)}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                    selectedColor === name ? "border-accent" : "border-border"
                  }`}
                >
                  <span
                    className="h-6 w-6 rounded-full border border-white/20"
                    style={{ backgroundColor: hex }}
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Size Selector */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">
              Select Size
            </span>
            <SizeGuideModal defaultTab={product.gender === "women" ? "women" : "men"} />
          </div>

          <div className="mt-1.5 grid grid-cols-6 gap-2">
            {SIZE_ORDER.map((size) => {
              const variant = variantsForColor.find((v) => v.size === size);
              const disabled = !variant || variant.stock_qty <= 0;
              const active = selectedSize === size && !disabled;

              return (
                <button
                  key={size}
                  type="button"
                  disabled={disabled}
                  onClick={() => setSelectedSize(size)}
                  className={`h-11 rounded-full border text-xs font-semibold transition-colors ${
                    disabled
                      ? "cursor-not-allowed border-border bg-surface text-muted/40 line-through"
                      : active
                        ? "border-accent bg-accent text-ink-dark"
                        : "border-border bg-surface text-ink hover:border-accent"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* CTAs */}
        <div className="mt-6 space-y-3">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToBag}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-ink-dark transition-all hover:bg-accent-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {addedFeedback ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2} />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
                <span>{isOutOfStock ? "Out of Stock" : "Add to Bag"}</span>
              </>
            )}
          </button>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Link
              href="/checkout"
              className="flex h-11 items-center justify-center rounded-full border border-border bg-surface text-xs font-semibold uppercase tracking-wider text-ink transition-colors hover:border-accent"
            >
              Proceed to Checkout
            </Link>
            <a
              href={`${BRAND.whatsappUrl}?text=${quickWhatsAppText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-surface text-xs font-semibold uppercase tracking-wider text-ink transition-colors hover:border-accent hover:text-accent"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Details */}
        <div className="mt-8 space-y-4 border-t border-border pt-6 text-sm leading-relaxed text-muted">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink">
              About This Piece
            </h2>
            <p className="mt-2">{product.description}</p>
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink">
              Delivery &amp; Returns
            </h2>
            <p className="mt-1">
              Orders are confirmed directly on WhatsApp. {BRAND.returnWindow} easy returns on
              unworn items.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
