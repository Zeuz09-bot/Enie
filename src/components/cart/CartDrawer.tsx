"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { BRAND } from "@/lib/constants";

export function CartDrawer() {
  const { items, totalCount, subtotalNgn, isOpen, closeDrawer, updateQuantity, removeItem } =
    useCart();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div className="fixed inset-0" onClick={closeDrawer} aria-hidden="true" />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-surface text-ink shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-bold uppercase tracking-wide">
            Your Bag ({totalCount})
          </h2>
          <button
            type="button"
            aria-label="Close bag drawer"
            onClick={closeDrawer}
            className="flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-ink"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-canvas text-accent">
              <ShoppingBag className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <h3 className="mt-4 text-lg font-bold uppercase tracking-wide text-ink">
              Your Bag Is Empty
            </h3>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted">
              Discover everyday creative pieces for men and women.
            </p>
            <Link
              href="/shop"
              onClick={closeDrawer}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-accent px-6 text-xs font-semibold uppercase tracking-wider text-ink-dark transition-colors hover:bg-accent-hover"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 divide-y divide-border overflow-y-auto px-6">
              {items.map((item) => (
                <div key={item.variantId} className="flex gap-4 py-4">
                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded-[8px] border border-border bg-canvas">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[9px] uppercase text-muted">
                        ENIÉ
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeDrawer}
                          className="text-sm font-semibold text-ink hover:text-accent"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted">
                          {item.color} | Size {item.size}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-ink">
                        &#8358;{(item.unitPriceNgn * item.quantity).toLocaleString("en-NG")}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex h-8 items-center rounded-full border border-border bg-canvas px-1">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center text-muted hover:text-ink"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="flex h-7 w-7 items-center justify-center text-muted hover:text-ink disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeItem(item.variantId)}
                        className="inline-flex h-11 items-center gap-1 px-2 text-xs text-muted underline underline-offset-4 hover:text-ink"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Sticky Footer */}
            <div className="border-t border-border bg-canvas p-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span className="text-base font-bold text-ink">
                  &#8358;{subtotalNgn.toLocaleString("en-NG")}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-muted">
                Delivery fee confirmed on WhatsApp. {BRAND.returnWindow} easy returns.
              </p>

              <div className="mt-4 space-y-2.5">
                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className="flex h-12 w-full items-center justify-center rounded-full bg-accent text-xs font-semibold uppercase tracking-wider text-ink-dark transition-colors hover:bg-accent-hover"
                >
                  Proceed to Checkout
                </Link>
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="flex h-11 w-full items-center justify-center rounded-full border border-border bg-surface text-xs font-semibold uppercase tracking-wider text-ink transition-colors hover:border-accent"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
