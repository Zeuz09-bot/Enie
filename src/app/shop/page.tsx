import { Suspense } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { getActiveCategories, getActiveProducts } from "@/lib/catalog";

export const revalidate = 60;

interface ShopPageProps {
  searchParams: Promise<{
    gender?: string;
    category?: string;
    sort?: string;
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const activeGender =
    params.gender === "men" || params.gender === "women" ? params.gender : "all";
  const activeCategory = params.category || "all";
  const activeSort =
    params.sort === "price-asc" || params.sort === "price-desc" ? params.sort : "newest";

  const [categories, products] = await Promise.all([
    getActiveCategories(),
    getActiveProducts({
      gender: activeGender === "all" ? undefined : activeGender,
      categorySlug: activeCategory,
      sort: activeSort,
    }),
  ]);

  const filteredCategories =
    activeGender === "all"
      ? categories
      : categories.filter((c) => c.gender === activeGender || c.gender === "unisex");

  return (
    <div className="mx-auto max-w-container px-4 py-10 lg:px-0">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <Link href="/" className="hover:text-accent">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-accent">Shop</span>
      </nav>

      <div className="mt-3">
        <h1 className="text-3xl font-extrabold uppercase italic tracking-tight text-ink md:text-4xl">
          The Collection
        </h1>
        <p className="mt-1 text-sm text-muted">
          Everyday creative pieces for men and women. Order directly on WhatsApp.
        </p>
      </div>

      <div className="mt-6">
        <Suspense fallback={<div className="h-20 animate-pulse rounded-card bg-surface" />}>
          <ShopFilters
            categories={filteredCategories}
            activeGender={activeGender}
            activeCategory={activeCategory}
            activeSort={activeSort}
            totalCount={products.length}
          />
        </Suspense>
      </div>

      {products.length === 0 ? (
        <div className="mt-8 rounded-card border border-border bg-surface p-10 text-center">
          <p className="text-sm text-muted">
            No pieces matched your current filter. Try clearing the category or switching tabs.
          </p>
          <Link
            href="/shop"
            className="mt-4 inline-flex h-9 items-center rounded-full bg-accent px-5 text-xs font-semibold text-ink-dark hover:bg-accent-hover"
          >
            View All Pieces
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-[14px] md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
