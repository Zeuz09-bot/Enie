import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/auth-server";

const MAX_IMAGES_PER_PRODUCT = 5;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const adminSession = await requireAdmin();
  if (!adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: productId } = await context.params;
  const supabase = createAdminClient();

  const { count, error: countError } = await supabase
    .from("product_images")
    .select("id", { count: "exact", head: true })
    .eq("product_id", productId);

  if (countError) {
    return NextResponse.json({ error: countError.message }, { status: 400 });
  }

  if ((count ?? 0) >= MAX_IMAGES_PER_PRODUCT) {
    return NextResponse.json(
      { error: `Maximum of ${MAX_IMAGES_PER_PRODUCT} images per product reached.` },
      { status: 400 }
    );
  }

  const contentType = request.headers.get("content-type") || "";
  let imageUrl = "";
  let altText = "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const file = formData.get("file");
    altText = String(formData.get("alt_text") || "");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required" }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 });
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: "Image must be 5 MB or smaller" }, { status: 400 });
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "webp";
    const filePath = `${productId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(filePath, buffer, { contentType: file.type, upsert: false });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 400 });
    }

    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(filePath);

    imageUrl = publicUrlData.publicUrl;
  } else {
    const body = (await request.json()) as { url?: string; alt_text?: string };
    if (!body.url || !body.url.startsWith("http")) {
      return NextResponse.json({ error: "Valid image URL is required" }, { status: 400 });
    }
    imageUrl = body.url.trim();
    altText = (body.alt_text || "").trim();
  }

  const { data: inserted, error: insertError } = await supabase
    .from("product_images")
    .insert({
      product_id: productId,
      url: imageUrl,
      alt_text: altText,
      sort_order: count ?? 0,
    })
    .select("id, url, alt_text, sort_order")
    .single();

  if (insertError || !inserted) {
    return NextResponse.json({ error: insertError?.message || "Failed to save image" }, { status: 400 });
  }

  return NextResponse.json({ ok: true, image: inserted }, { status: 201 });
}
