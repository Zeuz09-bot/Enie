import Link from "next/link";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { verifyOrderToken } from "@/lib/order-security";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";

interface OrderConfirmedPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ token?: string }>;
}

export default async function OrderConfirmedPage({
  params,
  searchParams,
}: OrderConfirmedPageProps) {
  const { code } = await params;
  const { token } = await searchParams;

  if (!token) {
    return (
      <div className="mx-auto max-w-container px-4 py-16 text-center lg:px-0">
        <h1 className="text-2xl font-bold uppercase text-ink">Access Token Required</h1>
        <p className="mt-2 text-sm text-muted">
          Use your full order confirmation link or track your order below.
        </p>
        <Link
          href="/track"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-6 text-xs font-semibold uppercase text-ink-dark"
        >
          Track Order
        </Link>
      </div>
    );
  }

  const supabase = createAdminClient();
  const { data: order } = await supabase
    .from("orders")
    .select(
      `
      order_code,
      access_token_hash,
      customer_name,
      customer_phone,
      delivery_area,
      delivery_address,
      order_note,
      subtotal_ngn,
      delivery_fee_ngn,
      total_ngn,
      status,
      order_items (
        product_name_snapshot,
        size_snapshot,
        color_snapshot,
        unit_price_ngn_snapshot,
        quantity
      )
    `
    )
    .eq("order_code", code.toUpperCase())
    .single();

  if (!order || !verifyOrderToken(token, order.access_token_hash)) {
    return (
      <div className="mx-auto max-w-container px-4 py-16 text-center lg:px-0">
        <h1 className="text-2xl font-bold uppercase text-ink">Order Not Found</h1>
        <p className="mt-2 text-sm text-muted">
          Please check your order code and access token.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-6 text-xs font-semibold uppercase text-ink-dark"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const items = (order.order_items ?? []) as Array<{
    product_name_snapshot: string;
    size_snapshot: string;
    color_snapshot: string;
    unit_price_ngn_snapshot: number;
    quantity: number;
  }>;

  const whatsappUrl = buildWhatsAppOrderUrl({
    businessNumber: process.env.WHATSAPP_BUSINESS_NUMBER || BRAND.whatsappDigits,
    orderCode: order.order_code,
    customerName: order.customer_name,
    customerPhone: order.customer_phone,
    deliveryArea: order.delivery_area,
    deliveryAddress: order.delivery_address,
    orderNote: order.order_note || "",
    items: items.map((item) => ({
      name: item.product_name_snapshot,
      size: item.size_snapshot,
      color: item.color_snapshot,
      quantity: item.quantity,
      unitPriceNgn: item.unit_price_ngn_snapshot,
    })),
    totalNgn: order.total_ngn,
  });

  return (
    <div className="mx-auto max-w-container px-4 py-12 lg:px-0">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-accent bg-accent/15 text-accent">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            WhatsApp Checkout
          </p>
          <h1 className="mt-1 text-4xl font-extrabold uppercase italic text-ink">
            Order Confirmed
          </h1>
          <p className="mt-1 text-sm font-semibold text-ink">Order #{order.order_code}</p>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
            Your order is saved. Tap the button below to send your order summary to our WhatsApp
            so we can confirm delivery and payment.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-ink-dark transition-colors hover:bg-accent-hover"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={2} />
              <span>Open WhatsApp</span>
            </a>
            <Link
              href="/shop"
              className="inline-flex h-12 items-center rounded-full border border-border bg-surface px-6 text-xs font-semibold uppercase tracking-wider text-ink hover:border-accent"
            >
              Continue Shopping
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-3">
            <div>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-ink-dark">
                1
              </span>
              <p className="mt-2 text-xs font-semibold text-ink">Send WhatsApp Message</p>
              <p className="mt-0.5 text-[11px] text-muted">Tap Open WhatsApp above</p>
            </div>
            <div>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface text-xs font-bold text-ink">
                2
              </span>
              <p className="mt-2 text-xs font-semibold text-ink">Confirm Delivery &amp; Payment</p>
              <p className="mt-0.5 text-[11px] text-muted">We reply fast with total &amp; fee</p>
            </div>
            <div>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface text-xs font-bold text-ink">
                3
              </span>
              <p className="mt-2 text-xs font-semibold text-ink">Dispatched to You</p>
              <p className="mt-0.5 text-[11px] text-muted">{BRAND.returnWindow} easy returns</p>
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-card border border-border bg-surface p-6 lg:col-span-5">
          <h2 className="text-base font-bold uppercase tracking-wide text-ink">
            Order Summary ({items.reduce((s, i) => s + i.quantity, 0)})
          </h2>

          <div className="mt-4 divide-y divide-border">
            {items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-semibold text-ink">{item.product_name_snapshot}</p>
                  <p className="text-muted">
                    {item.color_snapshot} | Size {item.size_snapshot} | Qty {item.quantity}
                  </p>
                </div>
                <span className="font-bold text-ink">
                  &#8358;{(item.unit_price_ngn_snapshot * item.quantity).toLocaleString("en-NG")}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 border-t border-border pt-4 text-xs">
            <div className="flex justify-between">
              <span className="text-muted">Delivery Area</span>
              <span className="text-ink">{order.delivery_area}</span>
            </div>
            <div className="flex justify-between text-sm font-bold">
              <span>Subtotal</span>
              <span>&#8358;{order.subtotal_ngn.toLocaleString("en-NG")}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
