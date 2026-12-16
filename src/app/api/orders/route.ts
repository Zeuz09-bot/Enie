import { NextResponse } from "next/server";
import { BRAND } from "@/lib/constants";
import {
  createOrderSchema,
  generateAccessToken,
  generateOrderCode,
  hashOrderToken,
} from "@/lib/order-security";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`orders:${ip}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many order attempts. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your delivery details and try again.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const orderCode = generateOrderCode();
  const accessToken = generateAccessToken();
  const tokenHash = hashOrderToken(accessToken);

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.rpc("create_whatsapp_order", {
      p_idempotency_key: input.idempotency_key,
      p_order_code: orderCode,
      p_access_token_hash: tokenHash,
      p_customer_name: input.customer_name,
      p_customer_phone: input.customer_phone,
      p_delivery_area: input.delivery_area,
      p_delivery_address: input.delivery_address,
      p_order_note: input.order_note,
      p_delivery_fee_ngn: 0,
      p_items: input.items,
    });

    if (error || !data || !Array.isArray(data) || data.length === 0) {
      const msg = error?.message || "Could not create order";
      const isConflict = /stock|unavailable/i.test(msg);
      return NextResponse.json({ error: msg }, { status: isConflict ? 409 : 400 });
    }

    const row = data[0] as {
      order_id: string;
      order_code: string;
      subtotal_ngn: number;
      delivery_fee_ngn: number;
      total_ngn: number;
      is_duplicate: boolean;
    };

    const { data: orderItems } = await supabase
      .from("order_items")
      .select("product_name_snapshot, size_snapshot, color_snapshot, unit_price_ngn_snapshot, quantity")
      .eq("order_id", row.order_id);

    const whatsappUrl = buildWhatsAppOrderUrl({
      businessNumber: process.env.WHATSAPP_BUSINESS_NUMBER || BRAND.whatsappDigits,
      orderCode: row.order_code,
      customerName: input.customer_name,
      customerPhone: input.customer_phone,
      deliveryArea: input.delivery_area,
      deliveryAddress: input.delivery_address,
      orderNote: input.order_note,
      items: (orderItems ?? []).map((item) => ({
        name: item.product_name_snapshot,
        size: item.size_snapshot,
        color: item.color_snapshot,
        quantity: item.quantity,
        unitPriceNgn: item.unit_price_ngn_snapshot,
      })),
      totalNgn: row.total_ngn,
    });

    return NextResponse.json(
      {
        order_code: row.order_code,
        access_token: accessToken,
        subtotal_ngn: row.subtotal_ngn,
        delivery_fee_ngn: row.delivery_fee_ngn,
        total_ngn: row.total_ngn,
        whatsapp_url: whatsappUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
