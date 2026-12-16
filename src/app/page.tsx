import { CategorySection } from "@/components/home/CategorySection";
import { HeroSection } from "@/components/home/HeroSection";
import { LatestDropsSection } from "@/components/home/LatestDropsSection";
import { TrustStrip } from "@/components/home/TrustStrip";
import { getActiveCategories, getActiveProducts } from "@/lib/catalog";

export const revalidate = 60;

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    getActiveCategories(),
    getActiveProducts({ limit: 6 }),
  ]);

  return (
    <>
      <HeroSection />
      <TrustStrip />
      <CategorySection categories={categories} />
      <LatestDropsSection products={products} />
    </>
  );
}
