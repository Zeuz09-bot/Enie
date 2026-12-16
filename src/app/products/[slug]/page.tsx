import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/pdp/ProductDetailClient";
import { getProductBySlug } from "@/lib/catalog";

export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-container px-4 py-10 lg:px-0">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted">
        <Link href="/" className="hover:text-accent">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/shop" className="hover:text-accent">
          Shop
        </Link>
        <span className="mx-2">/</span>
        <span className="text-accent">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />
    </div>
  );
}
