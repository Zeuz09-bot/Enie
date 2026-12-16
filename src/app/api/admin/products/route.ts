import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/auth-server";

const createProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(1000).default(""),
  gender: z.enum(["men", "women", "unisex"]),
  category_id: z.string().uuid().nullable().optional(),
  price_ngn: z.number().int().min(0),
  badge: z.enum(["new", "sale", "limited"]).nullable().optional(),
  status: z.enum(["draft", "active", "archived"]).default("active"),
  size: z.enum(["XS", "S", "M", "L", "XL", "XXL"]).default("M"),
  color_name: z.string().trim().min(1).max(60).default("Obsidian Black"),
  color_hex: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default("#0B0B0B"),
  stock_qty: z.number().int().min(0).default(10),
});

export async function POST(request: Request) {
  const adminSession = await requireAdmin();
  if (!adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const supabase = createAdminClient();

  const { data: product, error: prodError } = await supabase
    .from("products")
    .insert({
      name: d.name,
      slug: d.slug,
      description: d.description,
      gender: d.gender,
      category_id: d.category_id ?? null,
      price_ngn: d.price_ngn,
      badge: d.badge ?? null,
      status: d.status,
    })
    .select("id")
    .single();

  if (prodError || !product) {
    return NextResponse.json({ error: prodError?.message || "Failed to create product" }, { status: 400 });
  }

  const sku = `${d.slug.toUpperCase().replace(/[^A-Z0-9]/g, "")}-${d.size}-${Date.now().toString().slice(-4)}`;
  const { error: varError } = await supabase.from("product_variants").insert({
    product_id: product.id,
    size: d.size,
    color_name: d.color_name,
    color_hex: d.color_hex,
    sku,
    stock_qty: d.stock_qty,
    is_active: true,
  });

  if (varError) {
    return NextResponse.json({ error: varError.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, id: product.id }, { status: 201 });
}
