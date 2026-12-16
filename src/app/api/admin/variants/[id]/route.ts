import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/auth-server";

const updateVariantSchema = z.object({
  stock_qty: z.number().int().min(0).max(10000),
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

  const parsed = updateVariantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid stock quantity" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("product_variants")
    .update({ stock_qty: parsed.data.stock_qty })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: "Failed to update variant stock" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, stock_qty: parsed.data.stock_qty });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const adminSession = await requireAdmin();
  if (!adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = createAdminClient();
  const { error } = await supabase.from("product_variants").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
