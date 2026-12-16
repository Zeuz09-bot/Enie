import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/auth-server";

const addVariantSchema = z.object({
  size: z.enum(["XS", "S", "M", "L", "XL", "XXL"]),
  color_name: z.string().trim().min(1).max(60),
  color_hex: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default("#0B0B0B"),
  stock_qty: z.number().int().min(0).default(10),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const adminSession = await requireAdmin();
  if (!adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: productId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = addVariantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid variant data" }, { status: 400 });
  }

  const d = parsed.data;
  const supabase = createAdminClient();
  const sku = `EN-${productId.slice(0, 6).toUpperCase()}-${d.size}-${Date.now().toString().slice(-4)}`;

  const { data: variant, error } = await supabase
    .from("product_variants")
    .insert({
      product_id: productId,
      size: d.size,
      color_name: d.color_name,
      color_hex: d.color_hex,
      sku,
      stock_qty: d.stock_qty,
      is_active: true,
    })
    .select("id, size, color_name, sku, stock_qty")
    .single();

  if (error || !variant) {
    return NextResponse.json({ error: error?.message || "Failed to add variant" }, { status: 400 });
  }

  return NextResponse.json({ ok: true, variant }, { status: 201 });
}
