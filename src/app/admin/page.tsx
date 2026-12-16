import { redirect } from "next/navigation";
import {
  AdminDashboardClient,
  type AdminInquiryRow,
  type AdminOrderRow,
  type AdminProductRow,
} from "@/components/admin/AdminDashboardClient";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/auth-server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const adminSession = await requireAdmin();
  if (!adminSession) {
    redirect("/admin/login");
  }

  const supabase = createAdminClient();
  const [{ data: orders }, { data: products }, { data: inquiries }, { data: categories }] =
    await Promise.all([
      supabase
        .from("orders")
        .select(
          `
          id,
          order_code,
          customer_name,
          customer_phone,
          delivery_area,
          total_ngn,
          status,
          created_at,
          order_items ( product_name_snapshot, size_snapshot, quantity )
        `
        )
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("products")
        .select(
          `
          id,
          name,
          slug,
          description,
          gender,
          category_id,
          price_ngn,
          compare_at_price_ngn,
          badge,
          status,
          product_variants ( id, size, color_name, sku, stock_qty ),
          product_images ( id, url, alt_text, sort_order )
        `
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("inquiries")
        .select("id, name, email, phone, message, created_at")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase.from("categories").select("id, name").order("sort_order", { ascending: true }),
    ]);

  return (
    <AdminDashboardClient
      orders={(orders ?? []) as unknown as AdminOrderRow[]}
      products={(products ?? []) as unknown as AdminProductRow[]}
      inquiries={(inquiries ?? []) as unknown as AdminInquiryRow[]}
      categories={(categories ?? []) as Array<{ id: string; name: string }>}
    />
  );
}
