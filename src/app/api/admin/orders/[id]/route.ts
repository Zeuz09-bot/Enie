import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/auth-server";

const updateOrderSchema = z.object({
  status: z.enum([
    "pending_whatsapp",
    "confirmed",
    "paid",
    "dispatched",
    "delivered",
    "cancelled",
  ]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const adminSession = await requireAdmin();
  if (!adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: existing, error: fetchError } = await supabase
    .from("orders")
    .select("id, status, order_items(variant_id, quantity)")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const { error: updateError } = await supabase
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", id);

  if (updateError) {
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }

  // Restore stock if transitioning into cancelled from a non-cancelled state
  if (parsed.data.status === "cancelled" && existing.status !== "cancelled") {
    const items = (existing.order_items ?? []) as Array<{
      variant_id: string | null;
      quantity: number;
    }>;

    for (const item of items) {
      if (!item.variant_id) continue;
      const { data: variant } = await supabase
        .from("product_variants")
        .select("stock_qty")
        .eq("id", item.variant_id)
        .single();

      if (variant) {
        await supabase
          .from("product_variants")
          .update({ stock_qty: variant.stock_qty + item.quantity })
          .eq("id", item.variant_id);
      }
    }
  }

  return NextResponse.json({ ok: true, status: parsed.data.status });
}
