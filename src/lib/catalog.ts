import { createPublicClient } from "@/lib/supabase/public";
import { getConfiguredPriceNgn } from "@/config/pricing";

export type GenderScope = "men" | "women" | "unisex";

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  gender: GenderScope;
  image_url: string | null;
  icon_name: string;
  sort_order: number;
}

export interface ProductVariantRecord {
  id: string;
  size: "XS" | "S" | "M" | "L" | "XL" | "XXL";
  color_name: string;
  color_hex: string;
  sku: string;
  stock_qty: number;
  is_active: boolean;
}

export interface ProductImageRecord {
  id: string;
  url: string;
  alt_text: string;
  sort_order: number;
}

export interface ProductRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  gender: GenderScope;
  category_id: string | null;
  price_ngn: number;
  compare_at_price_ngn: number | null;
  badge: "new" | "sale" | "limited" | null;
  created_at: string;
  categories?: { name: string; slug: string } | null;
  product_variants: ProductVariantRecord[];
  product_images: ProductImageRecord[];
}

export async function getActiveCategories(): Promise<CategoryRecord[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, gender, image_url, icon_name, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return [];
    return data as CategoryRecord[];
  } catch {
    return [];
  }
}

export interface GetProductsOptions {
  gender?: "men" | "women";
  categorySlug?: string;
  sort?: "newest" | "price-asc" | "price-desc";
  limit?: number;
}

export async function getActiveProducts(options: GetProductsOptions = {}): Promise<ProductRecord[]> {
  try {
    const supabase = createPublicClient();
    let query = supabase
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
        created_at,
        categories ( name, slug ),
        product_variants ( id, size, color_name, color_hex, sku, stock_qty, is_active ),
        product_images ( id, url, alt_text, sort_order )
      `
      )
      .eq("status", "active");

    if (options.gender === "men") {
      query = query.in("gender", ["men", "unisex"]);
    } else if (options.gender === "women") {
      query = query.in("gender", ["women", "unisex"]);
    }

    if (options.sort === "price-asc") {
      query = query.order("price_ngn", { ascending: true });
    } else if (options.sort === "price-desc") {
      query = query.order("price_ngn", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    if (options.limit) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    let products = (data as unknown as ProductRecord[]).map((p) => ({
      ...p,
      price_ngn: getConfiguredPriceNgn(p.slug, p.price_ngn),
    }));
    if (options.categorySlug && options.categorySlug !== "all") {
      products = products.filter((p) => p.categories?.slug === options.categorySlug);
    }

    return products;
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<ProductRecord | null> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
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
        created_at,
        categories ( name, slug ),
        product_variants ( id, size, color_name, color_hex, sku, stock_qty, is_active ),
        product_images ( id, url, alt_text, sort_order )
      `
      )
      .eq("slug", slug)
      .eq("status", "active")
      .single();

    if (error || !data) return null;
    const product = data as unknown as ProductRecord;
    return {
      ...product,
      price_ngn: getConfiguredPriceNgn(product.slug, product.price_ngn),
    };
  } catch {
    return null;
  }
}
