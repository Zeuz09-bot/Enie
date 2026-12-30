import Link from "next/link";
import { ArrowRight, Layers, Scissors, Shirt, Sparkles } from "lucide-react";
import type { CategoryRecord } from "@/lib/catalog";

interface CategorySectionProps {
  categories: CategoryRecord[];
}

function getCategoryIcon(iconName: string) {
  switch (iconName) {
    case "layers":
      return Layers;
    case "sparkles":
      return Sparkles;
    case "scissors":
      return Scissors;
    default:
      return Shirt;
  }
}

export function CategorySection({ categories }: CategorySectionProps) {
  const visible = categories.slice(0, 6);

  return (
    <section className="relative mt-4 overflow-hidden py-4">
      {/* Decorative left slashes (reference detail, hidden from screen readers) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 80 180"
        className="pointer-events-none absolute -left-2 top-10 hidden h-40 w-16 opacity-60 xl:block"
      >
        <g fill="#F5B700">
          <polygon points="0,0 18,0 50,180 32,180" />
          <polygon points="28,0 40,0 72,180 60,180" />
        </g>
      </svg>

      <div className="mx-auto max-w-container px-4 lg:px-0">
        {/* Section Header */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="block h-[2px] w-4 bg-accent" aria-hidden="true" />
            <h2 className="mt-1.5 text-[20px] font-semibold leading-tight text-ink">
              Shop by Category
            </h2>
            <p className="mt-0.5 text-[11px] text-muted">
              Curated pieces for men and women
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex h-[28px] shrink-0 items-center gap-1.5 rounded-full border border-white/40 px-3 text-[11px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            <span>View All Categories</span>
            <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
          </Link>
        </div>

        {/* Responsive grid: balanced for both small launch catalogs and full 6-category rows */}
        <div
          className={`mt-4 grid gap-[14px] ${
            visible.length <= 2
              ? "grid-cols-2 md:max-w-2xl"
              : visible.length <= 4
                ? "grid-cols-2 md:grid-cols-4"
                : "no-scrollbar flex snap-x snap-mandatory overflow-x-auto pb-1 md:grid md:grid-cols-3 md:overflow-visible lg:grid-cols-6"
          }`}
        >
          {visible.map((category) => {
            const Icon = getCategoryIcon(category.icon_name);
            const href =
              category.gender === "women"
                ? `/shop?gender=women&category=${category.slug}`
                : category.gender === "men"
                  ? `/shop?gender=men&category=${category.slug}`
                  : `/shop?category=${category.slug}`;

            return (
              <Link
                key={category.id}
                href={href}
                className={`group relative overflow-hidden rounded-card border border-white/15 bg-surface ${
                  visible.length <= 2
                    ? "h-[220px] md:h-[260px]"
                    : "h-[146px] min-w-[42%] shrink-0 snap-start md:min-w-0"
                }`}
              >
                {category.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={category.image_url}
                    alt={category.name}
                    className="h-full w-full object-cover object-top transition-transform duration-300 md:group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#232323] to-[#121212]" />
                )}

                {/* Bottom dark gradient */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
                />

                {/* Bottom-center icon, label, Shop Now */}
                <div className="absolute inset-x-0 bottom-3 flex flex-col items-center text-center">
                  <Icon className="h-6 w-6 text-ink" strokeWidth={1.5} aria-hidden="true" />
                  <span className="mt-1 text-[13px] font-semibold leading-tight text-ink">
                    {category.name}
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-accent">
                    <span>Shop Now</span>
                    <ArrowRight className="h-2.5 w-2.5" strokeWidth={2} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
