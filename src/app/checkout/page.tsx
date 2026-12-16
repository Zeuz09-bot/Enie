"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Lock, MessageCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { BRAND } from "@/lib/constants";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotalNgn, clearCart } = useCart();

  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : "00000000-0000-4000-8000-000000000000"
  );
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotency_key: idempotencyKey,
          customer_name: customerName,
          customer_phone: customerPhone,
          delivery_area: deliveryArea,
          delivery_address: deliveryAddress,
          order_note: orderNote,
          items: items.map((i) => ({
            variant_id: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit order. Please check your details.");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/orders/${data.order_code}?token=${encodeURIComponent(data.access_token)}`);
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-container px-4 py-16 text-center lg:px-0">
        <h1 className="text-3xl font-extrabold uppercase italic text-ink">Your Bag Is Empty</h1>
        <p className="mt-2 text-sm text-muted">
          Add pieces from the collection before checking out on WhatsApp.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-6 text-xs font-semibold uppercase tracking-wider text-ink-dark hover:bg-accent-hover"
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-container px-4 py-10 lg:px-0">
      <h1 className="text-3xl font-extrabold uppercase italic tracking-tight text-ink">
        WhatsApp Checkout
      </h1>
      <p className="mt-1 text-sm text-muted">
        Enter your delivery details below. Your order summary will open directly in WhatsApp.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-card border border-border bg-surface p-6 lg:col-span-7"
        >
          {error && (
            <div
              role="alert"
              className="rounded-[8px] border border-badge-sale bg-badge-sale/15 p-3 text-xs text-ink"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="customer_name" className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Full Name *
              </label>
              <input
                id="customer_name"
                required
                minLength={2}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Adaeze Okafor"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-canvas px-3.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="customer_phone" className="block text-xs font-semibold uppercase tracking-wider text-muted">
                WhatsApp Phone *
              </label>
              <input
                id="customer_phone"
                type="tel"
                required
                minLength={7}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="e.g. 08012345678"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-canvas px-3.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="delivery_area" className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Delivery Area / State *
            </label>
            <input
              id="delivery_area"
              required
              minLength={2}
              value={deliveryArea}
              onChange={(e) => setDeliveryArea(e.target.value)}
              placeholder="e.g. Lekki, Lagos or Wuse II, Abuja"
              className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-canvas px-3.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="delivery_address" className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Delivery Address *
            </label>
            <input
              id="delivery_address"
              required
              minLength={5}
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="House number, street name, landmark"
              className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-canvas px-3.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="order_note" className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Order Note (Optional)
            </label>
            <textarea
              id="order_note"
              rows={3}
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              placeholder="Sizing note, preferred delivery time, or gift message..."
              className="mt-1.5 w-full rounded-[10px] border border-border bg-canvas p-3.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-ink-dark transition-all hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating Order...</span>
              </>
            ) : (
              <>
                <MessageCircle className="h-4 w-4" strokeWidth={2} />
                <span>Confirm &amp; Open WhatsApp</span>
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
            <Lock className="h-3.5 w-3.5 text-accent" />
            <span>Prices and stock are verified on our server before WhatsApp opens.</span>
          </p>
        </form>

        {/* Order Summary */}
        <aside className="h-fit rounded-card border border-border bg-surface p-6 lg:col-span-5">
          <h2 className="text-base font-bold uppercase tracking-wide text-ink">
            Order Summary ({items.reduce((s, i) => s + i.quantity, 0)})
          </h2>

          <div className="mt-4 divide-y divide-border">
            {items.map((item) => (
              <div key={item.variantId} className="flex items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-semibold text-ink">{item.name}</p>
                  <p className="text-muted">
                    {item.color} | Size {item.size} | Qty {item.quantity}
                  </p>
                </div>
                <span className="font-bold text-ink">
                  &#8358;{(item.unitPriceNgn * item.quantity).toLocaleString("en-NG")}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 border-t border-border pt-4 text-xs">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span className="font-semibold text-ink">
                &#8358;{subtotalNgn.toLocaleString("en-NG")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Delivery</span>
              <span className="text-accent">Confirmed on WhatsApp</span>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-sm font-bold">
              <span>Estimated Total</span>
              <span>&#8358;{subtotalNgn.toLocaleString("en-NG")}</span>
            </div>
          </div>

          <p className="mt-4 rounded-[8px] border border-border bg-canvas p-3 text-[11px] text-muted">
            {BRAND.returnWindow} easy returns on unworn items.
          </p>
        </aside>
      </div>
    </div>
  );
}
