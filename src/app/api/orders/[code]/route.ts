import { NextResponse } from "next/server";
import { BRAND } from "@/lib/constants";
import { verifyOrderToken } from "@/lib/order-security";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`track:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many lookup attempts" }, { status: 429 });
  }

  const { code } = await context.params;
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") || "";

  if (!code || !token) {
    return NextResponse.json({ error: "Order code and access token are required" }, { status: 400 });
  }

  try {
    const supabase = createAdminClient();
    const { data: order, error } = await supabase
      .from("orders")
      .select(
        `
        id,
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
        created_at,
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

    if (error || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (!verifyOrderToken(token, order.access_token_hash)) {
      return NextResponse.json({ error: "Invalid access token" }, { status: 403 });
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

    return NextResponse.json({
      order_code: order.order_code,
      status: order.status,
      customer_name: order.customer_name,
      delivery_area: order.delivery_area,
      subtotal_ngn: order.subtotal_ngn,
      delivery_fee_ngn: order.delivery_fee_ngn,
      total_ngn: order.total_ngn,
      created_at: order.created_at,
      whatsapp_url: whatsappUrl,
      items,
    });
  } catch {
    return NextResponse.json({ error: "Unable to load order" }, { status: 500 });
  }
}
