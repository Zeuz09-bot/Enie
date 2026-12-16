"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { CategoryRecord } from "@/lib/catalog";

interface ShopFiltersProps {
  categories: CategoryRecord[];
  activeGender: "all" | "men" | "women";
  activeCategory: string;
  activeSort: string;
  totalCount: number;
}

const GENDER_TABS = [
  { key: "all", label: "All" },
  { key: "men", label: "Men" },
  { key: "women", label: "Women" },
] as const;

export function ShopFilters({
  categories,
  activeGender,
  activeCategory,
  activeSort,
  totalCount,
}: ShopFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === "all") {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    }
    const qs = params.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  };

  return (
    <div className="space-y-4">
      {/* Persistent Men / Women / All Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-2" role="tablist" aria-label="Filter by gender">
          {GENDER_TABS.map((tab) => {
            const selected = activeGender === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => updateParams({ gender: tab.key, category: null })}
                className={`h-9 rounded-full px-5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  selected
                    ? "bg-accent text-ink-dark"
                    : "border border-border bg-surface text-ink hover:border-accent"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">
            {totalCount} {totalCount === 1 ? "piece" : "pieces"}
          </span>
          <label className="sr-only" htmlFor="shop-sort">
            Sort products
          </label>
          <select
            id="shop-sort"
            value={activeSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="h-9 rounded-[10px] border border-border bg-surface px-3 text-xs text-ink focus:border-accent focus:outline-none"
          >
            <option value="newest">Sort: Latest Drops</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => updateParams({ category: null })}
          className={`h-8 shrink-0 rounded-full px-4 text-xs font-medium transition-colors ${
            activeCategory === "all"
              ? "border border-accent bg-accent/15 text-accent"
              : "border border-border bg-surface text-muted hover:text-ink"
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => {
          const selected = activeCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParams({ category: cat.slug })}
              className={`h-8 shrink-0 rounded-full px-4 text-xs font-medium transition-colors ${
                selected
                  ? "border border-accent bg-accent/15 text-accent"
                  : "border border-border bg-surface text-muted hover:text-ink"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
