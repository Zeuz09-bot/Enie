"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  LogOut,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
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

export interface AdminProductImageRow {
  id: string;
  url: string;
  alt_text: string;
  sort_order: number;
}

export interface AdminProductVariantRow {
  id: string;
  size: string;
  color_name: string;
  sku: string;
  stock_qty: number;
}

export interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  gender: "men" | "women" | "unisex";
  category_id: string | null;
  price_ngn: number;
  compare_at_price_ngn: number | null;
  badge: "new" | "sale" | "limited" | null;
  status: "draft" | "active" | "archived";
  product_variants: AdminProductVariantRow[];
  product_images: AdminProductImageRow[];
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

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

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

  // Create Product Form
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newGender, setNewGender] = useState<"men" | "women" | "unisex">("unisex");
  const [newCategoryId, setNewCategoryId] = useState(categories[0]?.id ?? "");
  const [newPrice, setNewPrice] = useState("25000");
  const [newStock, setNewStock] = useState("10");

  // Edit Product state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editComparePrice, setEditComparePrice] = useState("");
  const [editGender, setEditGender] = useState<"men" | "women" | "unisex">("unisex");
  const [editBadge, setEditBadge] = useState<string>("");
  const [editStatus, setEditStatus] = useState<"draft" | "active" | "archived">("active");
  const [editDescription, setEditDescription] = useState("");

  // Add Variant state per product
  const [addingVariantProductId, setAddingVariantProductId] = useState<string | null>(null);
  const [varSize, setVarSize] = useState<string>("M");
  const [varColorName, setVarColorName] = useState("Obsidian Black");
  const [varColorHex, setVarColorHex] = useState("#0B0B0B");
  const [varStock, setVarStock] = useState("10");

  // Add Image URL fallback per product
  const [imageUrlInput, setImageUrlInput] = useState<Record<string, string>>({});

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
      setFeedback("Product created. Reloading list...");
      router.refresh();
    } else {
      const data = await res.json();
      setFeedback(data.error || "Could not create product.");
    }
    setBusyId(null);
  };

  const startEditProduct = (product: AdminProductRow) => {
    setEditingProductId(product.id);
    setEditName(product.name);
    setEditPrice(String(product.price_ngn));
    setEditComparePrice(product.compare_at_price_ngn ? String(product.compare_at_price_ngn) : "");
    setEditGender(product.gender);
    setEditBadge(product.badge || "");
    setEditStatus(product.status);
    setEditDescription(product.description || "");
  };

  const handleSaveProduct = async (productId: string) => {
    setBusyId(productId);
    setFeedback(null);

    const payload = {
      name: editName,
      price_ngn: Number(editPrice) || 0,
      compare_at_price_ngn: editComparePrice ? Number(editComparePrice) : null,
      gender: editGender,
      badge: editBadge ? (editBadge as "new" | "sale" | "limited") : null,
      status: editStatus,
      description: editDescription,
    };

    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, ...payload } : p))
      );
      setEditingProductId(null);
      setFeedback("Product updated.");
      router.refresh();
    } else {
      const data = await res.json();
      setFeedback(data.error || "Failed to update product.");
    }
    setBusyId(null);
  };

  const handleDeleteProduct = async (product: AdminProductRow) => {
    if (!window.confirm(`Delete "${product.name}" and all its variants and images?`)) {
      return;
    }
    setBusyId(product.id);
    setFeedback(null);

    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setFeedback(`Deleted "${product.name}".`);
      router.refresh();
    } else {
      const data = await res.json();
      setFeedback(data.error || "Could not delete product.");
    }
    setBusyId(null);
  };

  const handleUploadImageFile = async (productId: string, file: File) => {
    setBusyId(`img-${productId}`);
    setFeedback(null);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`/api/admin/products/${productId}/images`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (res.ok && data.image) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, product_images: [...(p.product_images ?? []), data.image] }
            : p
        )
      );
      setFeedback("Image uploaded.");
    } else {
      setFeedback(data.error || "Image upload failed.");
    }
    setBusyId(null);
  };

  const handleAddImageUrl = async (productId: string) => {
    const url = (imageUrlInput[productId] || "").trim();
    if (!url) return;
    setBusyId(`img-${productId}`);
    setFeedback(null);

    const res = await fetch(`/api/admin/products/${productId}/images`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    const data = await res.json();
    if (res.ok && data.image) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, product_images: [...(p.product_images ?? []), data.image] }
            : p
        )
      );
      setImageUrlInput((prev) => ({ ...prev, [productId]: "" }));
      setFeedback("Image added.");
    } else {
      setFeedback(data.error || "Could not add image URL.");
    }
    setBusyId(null);
  };

  const handleDeleteImage = async (productId: string, imageId: string) => {
    setBusyId(imageId);
    setFeedback(null);
    const res = await fetch(`/api/admin/images/${imageId}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, product_images: p.product_images.filter((i) => i.id !== imageId) }
            : p
        )
      );
      setFeedback("Image deleted.");
    } else {
      setFeedback("Could not delete image.");
    }
    setBusyId(null);
  };

  const handleAddVariant = async (productId: string) => {
    setBusyId(`var-${productId}`);
    setFeedback(null);
    const res = await fetch(`/api/admin/products/${productId}/variants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        size: varSize,
        color_name: varColorName,
        color_hex: varColorHex,
        stock_qty: Number(varStock) || 0,
      }),
    });

    const data = await res.json();
    if (res.ok && data.variant) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, product_variants: [...p.product_variants, data.variant] }
            : p
        )
      );
      setAddingVariantProductId(null);
      setFeedback("Variant added.");
    } else {
      setFeedback(data.error || "Could not add variant.");
    }
    setBusyId(null);
  };

  const handleDeleteVariant = async (productId: string, variantId: string) => {
    setBusyId(variantId);
    setFeedback(null);
    const res = await fetch(`/api/admin/variants/${variantId}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, product_variants: p.product_variants.filter((v) => v.id !== variantId) }
            : p
        )
      );
      setFeedback("Variant removed.");
    } else {
      setFeedback("Could not remove variant.");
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
          {/* Add New Product Form */}
          <form
            onSubmit={handleCreateProduct}
            className="grid grid-cols-1 gap-3 rounded-card border border-border bg-surface p-5 md:grid-cols-6"
          >
            <input
              required
              placeholder="New product name"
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

          {/* Product List */}
          <div className="space-y-5">
            {products.map((product) => {
              const images = [...(product.product_images ?? [])].sort(
                (a, b) => a.sort_order - b.sort_order
              );
              const isEditing = editingProductId === product.id;

              return (
                <div key={product.id} className="rounded-card border border-border bg-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-base font-bold text-ink">{product.name}</h3>
                      <p className="text-xs text-muted">
                        {product.gender.toUpperCase()} | &#8358;
                        {product.price_ngn.toLocaleString("en-NG")} | Status: {product.status}
                        {product.badge ? ` | Badge: ${product.badge.toUpperCase()}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          isEditing ? setEditingProductId(null) : startEditProduct(product)
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-canvas px-3 text-xs text-ink hover:border-accent"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>{isEditing ? "Cancel" : "Edit"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === product.id}
                        onClick={() => handleDeleteProduct(product)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-badge-sale/50 bg-canvas px-3 text-xs text-badge-sale hover:bg-badge-sale/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Inline Edit Product Form */}
                  {isEditing && (
                    <div className="mt-4 grid grid-cols-1 gap-3 rounded-[8px] border border-border bg-canvas p-4 sm:grid-cols-3">
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Product name"
                        className="h-9 rounded border border-border bg-surface px-3 text-xs text-ink"
                      />
                      <input
                        type="number"
                        min={0}
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        placeholder="Price (NGN)"
                        className="h-9 rounded border border-border bg-surface px-3 text-xs text-ink"
                      />
                      <input
                        type="number"
                        min={0}
                        value={editComparePrice}
                        onChange={(e) => setEditComparePrice(e.target.value)}
                        placeholder="Old price (optional)"
                        className="h-9 rounded border border-border bg-surface px-3 text-xs text-ink"
                      />
                      <select
                        value={editGender}
                        onChange={(e) => setEditGender(e.target.value as "men" | "women" | "unisex")}
                        className="h-9 rounded border border-border bg-surface px-3 text-xs text-ink"
                      >
                        <option value="men">Men</option>
                        <option value="women">Women</option>
                        <option value="unisex">Unisex</option>
                      </select>
                      <select
                        value={editBadge}
                        onChange={(e) => setEditBadge(e.target.value)}
                        className="h-9 rounded border border-border bg-surface px-3 text-xs text-ink"
                      >
                        <option value="">No badge</option>
                        <option value="new">New</option>
                        <option value="sale">Sale</option>
                        <option value="limited">Limited</option>
                      </select>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as "draft" | "active" | "archived")}
                        className="h-9 rounded border border-border bg-surface px-3 text-xs text-ink"
                      >
                        <option value="active">Active</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                      </select>
                      <textarea
                        rows={2}
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        placeholder="Description"
                        className="rounded border border-border bg-surface p-2 text-xs text-ink sm:col-span-2"
                      />
                      <button
                        type="button"
                        disabled={busyId === product.id}
                        onClick={() => handleSaveProduct(product.id)}
                        className="h-9 self-end rounded-full bg-accent px-4 text-xs font-semibold text-ink-dark hover:bg-accent-hover"
                      >
                        Save Changes
                      </button>
                    </div>
                  )}

                  {/* Product Images (Max 5) */}
                  <div className="mt-4 border-t border-border pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Product Images ({images.length} / 5)
                      </span>
                      {images.length < 5 && (
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-accent px-3 text-[11px] font-semibold text-ink-dark hover:bg-accent-hover">
                            <ImagePlus className="h-3.5 w-3.5" />
                            <span>Upload Photo</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              disabled={busyId === `img-${product.id}`}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleUploadImageFile(product.id, file);
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <div className="flex items-center gap-1">
                            <input
                              type="url"
                              placeholder="or paste image URL..."
                              value={imageUrlInput[product.id] || ""}
                              onChange={(e) =>
                                setImageUrlInput((prev) => ({
                                  ...prev,
                                  [product.id]: e.target.value,
                                }))
                              }
                              className="h-8 w-44 rounded-[8px] border border-border bg-canvas px-2.5 text-[11px] text-ink"
                            />
                            <button
                              type="button"
                              disabled={busyId === `img-${product.id}`}
                              onClick={() => handleAddImageUrl(product.id)}
                              className="h-8 rounded-full border border-border bg-canvas px-3 text-[11px] font-semibold text-ink hover:border-accent"
                            >
                              Add URL
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {images.length === 0 ? (
                      <p className="mt-2 text-xs text-muted">
                        No images uploaded yet (showing placeholder on storefront).
                      </p>
                    ) : (
                      <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                        {images.map((img) => (
                          <div
                            key={img.id}
                            className="group relative aspect-[4/5] overflow-hidden rounded-[8px] border border-border bg-canvas"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={img.url}
                              alt={img.alt_text || product.name}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              aria-label="Delete image"
                              disabled={busyId === img.id}
                              onClick={() => handleDeleteImage(product.id, img.id)}
                              className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/80 text-white hover:bg-badge-sale"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Variants & Stock */}
                  <div className="mt-4 border-t border-border pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Sizes &amp; Stock
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setAddingVariantProductId(
                            addingVariantProductId === product.id ? null : product.id
                          )
                        }
                        className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-canvas px-3 text-[11px] font-semibold text-ink hover:border-accent"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add Size / Color</span>
                      </button>
                    </div>

                    {addingVariantProductId === product.id && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 rounded-[8px] border border-border bg-canvas p-3">
                        <select
                          value={varSize}
                          onChange={(e) => setVarSize(e.target.value)}
                          className="h-8 rounded border border-border bg-surface px-2 text-xs text-ink"
                        >
                          {SIZES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <input
                          value={varColorName}
                          onChange={(e) => setVarColorName(e.target.value)}
                          placeholder="Color name"
                          className="h-8 w-32 rounded border border-border bg-surface px-2 text-xs text-ink"
                        />
                        <input
                          type="color"
                          value={varColorHex}
                          onChange={(e) => setVarColorHex(e.target.value)}
                          className="h-8 w-10 rounded border border-border bg-surface p-0.5"
                        />
                        <input
                          type="number"
                          min={0}
                          value={varStock}
                          onChange={(e) => setVarStock(e.target.value)}
                          placeholder="Stock"
                          className="h-8 w-20 rounded border border-border bg-surface px-2 text-xs text-ink"
                        />
                        <button
                          type="button"
                          disabled={busyId === `var-${product.id}`}
                          onClick={() => handleAddVariant(product.id)}
                          className="h-8 rounded-full bg-accent px-4 text-xs font-semibold text-ink-dark hover:bg-accent-hover"
                        >
                          Save Variant
                        </button>
                      </div>
                    )}

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                      {product.product_variants.map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between gap-2 rounded-[8px] border border-border bg-canvas px-3 py-2 text-xs"
                        >
                          <span className="truncate">
                            {v.size} ({v.color_name})
                          </span>
                          <div className="flex items-center gap-1.5">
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
                            <button
                              type="button"
                              aria-label={`Delete variant ${v.size}`}
                              disabled={busyId === v.id}
                              onClick={() => handleDeleteVariant(product.id, v.id)}
                              className="flex h-7 w-7 items-center justify-center text-muted hover:text-badge-sale"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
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
