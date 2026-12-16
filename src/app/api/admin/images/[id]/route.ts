import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/auth-server";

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

  const { data: existing } = await supabase
    .from("product_images")
    .select("url")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("product_images").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // Clean up from Supabase Storage if hosted in product-images bucket
  if (existing?.url && existing.url.includes("/storage/v1/object/public/product-images/")) {
    const path = existing.url.split("/storage/v1/object/public/product-images/")[1];
    if (path) {
      await supabase.storage.from("product-images").remove([path]);
    }
  }

  return NextResponse.json({ ok: true });
}
