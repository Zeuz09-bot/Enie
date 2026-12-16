"use client";

import { useState } from "react";
import { Loader2, Search } from "lucide-react";

interface TrackedOrder {
  order_code: string;
  status: string;
  customer_name: string;
  delivery_area: string;
  total_ngn: number;
  created_at: string;
  whatsapp_url: string;
  items: Array<{
    product_name_snapshot: string;
    size_snapshot: string;
    color_snapshot: string;
    unit_price_ngn_snapshot: number;
    quantity: number;
  }>;
}

export default function TrackOrderPage() {
  const [orderCode, setOrderCode] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedOrder | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderCode.trim())}?token=${encodeURIComponent(token.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-container px-4 py-12 lg:px-0">
      <div className="mx-auto max-w-xl">
        <h1 className="text-3xl font-extrabold uppercase italic text-ink">Track Order</h1>
        <p className="mt-1 text-sm text-muted">
          Enter your order code and confirmation token to check your order status.
        </p>

        <form
          onSubmit={handleLookup}
          className="mt-6 space-y-4 rounded-card border border-border bg-surface p-6"
        >
          <div>
            <label htmlFor="track-code" className="block text-xs font-semibold uppercase text-muted">
              Order Code
            </label>
            <input
              id="track-code"
              required
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value)}
              placeholder="e.g. EN-7K9M2P"
              className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="track-token" className="block text-xs font-semibold uppercase text-muted">
              Access Token
            </label>
            <input
              id="track-token"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste token from your confirmation link"
              className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-badge-sale">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent text-xs font-semibold uppercase tracking-wider text-ink-dark hover:bg-accent-hover disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span>Check Status</span>
          </button>
        </form>

        {result && (
          <div className="mt-6 rounded-card border border-border bg-surface p-6 text-sm">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="font-bold text-ink">Order #{result.order_code}</span>
              <span className="rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase text-ink-dark">
                {result.status.replace("_", " ")}
              </span>
            </div>
            <p className="mt-3 text-xs text-muted">
              Customer: {result.customer_name} | Area: {result.delivery_area}
            </p>
            <div className="mt-3 space-y-1 text-xs">
              {result.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {item.product_name_snapshot} ({item.size_snapshot}) x{item.quantity}
                  </span>
                  <span>&#8358;{(item.unit_price_ngn_snapshot * item.quantity).toLocaleString("en-NG")}</span>
                </div>
              ))}
            </div>
            <a
              href={result.whatsapp_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-10 items-center rounded-full border border-accent px-4 text-xs font-semibold text-accent hover:bg-accent hover:text-ink-dark"
            >
              Message Us on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
