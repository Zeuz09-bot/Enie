"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Package, ShoppingCart, MessageSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export interface AdminOrderRow {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  delivery_area: string;
  total_ngn: number;
  status: string;
  created_at: string;
  order_items: Array<{
    product_name_snapshot: string;
    size_snapshot: string;
    quantity: number;
  }>;
}

export interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  gender: string;
  price_ngn: number;
  status: string;
  product_variants: Array<{
    id: string;
    size: string;
    color_name: string;
    sku: string;
    stock_qty: number;
  }>;
}

export interface AdminInquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  created_at: string;
}

interface AdminDashboardClientProps {
  orders: AdminOrderRow[];
  products: AdminProductRow[];
  inquiries: AdminInquiryRow[];
  categories: Array<{ id: string; name: string }>;
}

const ORDER_STATUSES = [
  "pending_whatsapp",
  "confirmed",
  "paid",
  "dispatched",
  "delivered",
  "cancelled",
] as const;

export function AdminDashboardClient({
  orders: initialOrders,
  products: initialProducts,
  inquiries,
  categories,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "inventory" | "inquiries">("orders");
  const [orders, setOrders] = useState(initialOrders);
  const [products, setProducts] = useState(initialProducts);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // New Product Form
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newGender, setNewGender] = useState<"men" | "women" | "unisex">("unisex");
  const [newCategoryId, setNewCategoryId] = useState(categories[0]?.id ?? "");
  const [newPrice, setNewPrice] = useState("25000");
  const [newStock, setNewStock] = useState("10");

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const handleOrderStatusChange = async (orderId: string, status: string) => {
    setBusyId(orderId);
    setFeedback(null);
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      setFeedback("Order status updated.");
      router.refresh();
    } else {
      setFeedback("Failed to update order status.");
    }
    setBusyId(null);
  };

  const handleStockChange = async (variantId: string, stockQty: number) => {
    setBusyId(variantId);
    setFeedback(null);
    const res = await fetch(`/api/admin/variants/${variantId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock_qty: Math.max(0, stockQty) }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => ({
          ...p,
          product_variants: p.product_variants.map((v) =>
            v.id === variantId ? { ...v, stock_qty: Math.max(0, stockQty) } : v
          ),
        }))
      );
      setFeedback("Stock updated.");
    } else {
      setFeedback("Failed to update stock.");
    }
    setBusyId(null);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId("create-product");
    setFeedback(null);

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        slug: newSlug.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
        gender: newGender,
        category_id: newCategoryId || null,
        price_ngn: Number(newPrice) || 0,
        stock_qty: Number(newStock) || 0,
        status: "active",
      }),
    });

    if (res.ok) {
      setNewName("");
      setNewSlug("");
      setFeedback("Product created.");
      router.refresh();
    } else {
      const data = await res.json();
      setFeedback(data.error || "Could not create product.");
    }
    setBusyId(null);
  };

  return (
    <div className="mx-auto max-w-container px-4 py-10 lg:px-0">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
            ENIÉ Operations
          </p>
          <h1 className="mt-1 text-3xl font-extrabold uppercase italic text-ink">
            Admin Console
          </h1>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-xs font-semibold text-ink hover:border-accent"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold uppercase ${
            tab === "orders"
              ? "bg-accent text-ink-dark"
              : "border border-border bg-surface text-ink"
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Orders ({orders.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("inventory")}
          className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold uppercase ${
            tab === "inventory"
              ? "bg-accent text-ink-dark"
              : "border border-border bg-surface text-ink"
          }`}
        >
          <Package className="h-4 w-4" />
          <span>Inventory ({products.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("inquiries")}
          className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold uppercase ${
            tab === "inquiries"
              ? "bg-accent text-ink-dark"
              : "border border-border bg-surface text-ink"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          <span>Inquiries ({inquiries.length})</span>
        </button>
      </div>

      {feedback && (
        <div className="mt-4 rounded-[8px] border border-accent/50 bg-accent/10 px-4 py-2 text-xs text-ink">
          {feedback}
        </div>
      )}

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <p className="rounded-card border border-border bg-surface p-8 text-center text-sm text-muted">
              No orders yet.
            </p>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-card border border-border bg-surface p-5 md:flex-row md:items-center"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-accent">#{order.order_code}</span>
                    <span className="text-sm font-semibold text-ink">{order.customer_name}</span>
                    <span className="text-xs text-muted">{order.customer_phone}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    Area: {order.delivery_area} | Total: &#8358;
                    {order.total_ngn.toLocaleString("en-NG")}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {order.order_items
                      .map((i) => `${i.product_name_snapshot} (${i.size_snapshot}) x${i.quantity}`)
                      .join(", ")}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`status-${order.id}`}>
                    Order status
                  </label>
                  <select
                    id={`status-${order.id}`}
                    disabled={busyId === order.id}
                    value={order.status}
                    onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                    className="h-10 rounded-[8px] border border-border bg-canvas px-3 text-xs font-semibold text-ink focus:border-accent focus:outline-none"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace("_", " ").toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Inventory Tab */}
      {tab === "inventory" && (
        <div className="mt-6 space-y-6">
          <form
            onSubmit={handleCreateProduct}
            className="grid grid-cols-1 gap-3 rounded-card border border-border bg-surface p-5 md:grid-cols-6"
          >
            <input
              required
              placeholder="Product name"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (!newSlug) {
                  setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
                }
              }}
              className="h-10 rounded-[8px] border border-border bg-canvas px-3 text-xs text-ink md:col-span-2"
            />
            <input
              required
              placeholder="slug-name"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              className="h-10 rounded-[8px] border border-border bg-canvas px-3 text-xs text-ink"
            />
            <select
              value={newGender}
              onChange={(e) => setNewGender(e.target.value as "men" | "women" | "unisex")}
              className="h-10 rounded-[8px] border border-border bg-canvas px-3 text-xs text-ink"
            >
              <option value="unisex">Unisex</option>
              <option value="men">Men</option>
              <option value="women">Women</option>
            </select>
            <select
              value={newCategoryId}
              onChange={(e) => setNewCategoryId(e.target.value)}
              className="h-10 rounded-[8px] border border-border bg-canvas px-3 text-xs text-ink"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="number"
                required
                min={0}
                placeholder="Price"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="h-10 w-24 rounded-[8px] border border-border bg-canvas px-2 text-xs text-ink"
              />
              <input
                type="number"
                required
                min={0}
                placeholder="Stock"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="h-10 w-16 rounded-[8px] border border-border bg-canvas px-2 text-xs text-ink"
              />
              <button
                type="submit"
                disabled={busyId === "create-product"}
                className="h-10 flex-1 rounded-full bg-accent px-4 text-xs font-semibold text-ink-dark hover:bg-accent-hover"
              >
                Add
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {products.map((product) => (
              <div key={product.id} className="rounded-card border border-border bg-surface p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-ink">{product.name}</h3>
                    <p className="text-xs text-muted">
                      {product.gender.toUpperCase()} | &#8358;
                      {product.price_ngn.toLocaleString("en-NG")} | {product.status}
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {product.product_variants.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-[8px] border border-border bg-canvas px-3 py-2 text-xs"
                    >
                      <span>
                        {v.size} ({v.color_name})
                      </span>
                      <input
                        type="number"
                        min={0}
                        aria-label={`Stock for ${product.name} ${v.size}`}
                        defaultValue={v.stock_qty}
                        disabled={busyId === v.id}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (!Number.isNaN(val) && val !== v.stock_qty) {
                            handleStockChange(v.id, val);
                          }
                        }}
                        className="h-7 w-14 rounded border border-border bg-surface px-1.5 text-center text-xs text-ink"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inquiries Tab */}
      {tab === "inquiries" && (
        <div className="mt-6 space-y-3">
          {inquiries.length === 0 ? (
            <p className="rounded-card border border-border bg-surface p-8 text-center text-sm text-muted">
              No inquiries yet.
            </p>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="rounded-card border border-border bg-surface p-5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink">
                    {inq.name} ({inq.email})
                  </span>
                  <span className="text-muted">
                    {new Date(inq.created_at).toLocaleDateString("en-NG")}
                  </span>
                </div>
                {inq.phone && <p className="mt-1 text-accent">Phone: {inq.phone}</p>}
                <p className="mt-2 text-muted">{inq.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
