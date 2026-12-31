import { eq } from "drizzle-orm";
import Image from "next/image";
import { notFound } from "next/navigation";

import Footer from "@/components/common/footer";
import { Header } from "@/components/common/header";
import ProductList from "@/components/common/product-list";
import { db } from "@/db";
import { productTable, productVariantTable } from "@/db/schema";
import formatCentsToUSD from "@/helpers/money";

import ProductActions from "./componets/product-actions";
import VariantSelector from "./componets/variant-selector";

interface ProductVariantPageProps {
  params: Promise<{ slug: string }>;
}

const ProductVariantPage = async ({ params }: ProductVariantPageProps) => {
  const { slug } = await params;
  const productVariant = await db.query.productVariantTable.findFirst({
    where: eq(productVariantTable.slug, slug),
    with: {
      product: {
        with: {
          variants: true,
        },
      },
    },
  });
  if (!productVariant) {
    return notFound();
  }
  const likelyProducts = await db.query.productTable.findMany({
    where: eq(productTable.categoryId, productVariant.product.categoryId),
    with: {
      variants: true,
    },
  });
  return (
    <>
      <Header />
      <div className="flex flex-1 flex-col space-y-6 lg:space-y-12">
        <div className="flex flex-col gap-6 lg:mx-auto lg:grid lg:w-full lg:max-w-7xl lg:grid-cols-2 lg:gap-12 lg:px-10">
          <div className="relative aspect-square w-full overflow-hidden lg:rounded-3xl">
            <Image
              src={productVariant.imageUrl}
              alt={productVariant.name}
              sizes="(min-width: 1024px) 50vw, 100vw"
              fill
              className="object-cover"
            />
          </div>

          <div className="flex flex-col space-y-6 lg:justify-center">
            <div className="px-5 lg:px-0">
              <VariantSelector
                selectedVariantSlug={productVariant.slug}
                variants={productVariant.product.variants}
              />
            </div>

            <div className="px-5 lg:px-0">
              {/* DESCRIÇÃO */}
              <h2 className="text-lg font-semibold lg:text-2xl">
                {productVariant.product.name}
              </h2>
              <h3 className="text-muted-foreground text-sm">
                {productVariant.name}
              </h3>
              <h3 className="text-lg font-semibold lg:text-2xl">
                {formatCentsToUSD(productVariant.priceInCents)}
              </h3>
            </div>

            <ProductActions productVariantId={productVariant.id} />

            <div className="px-5 lg:px-0">
              <p className="text-shadow-amber-600">
                {productVariant.product.description}
              </p>
            </div>
          </div>
        </div>

        <ProductList title="Talvez você goste" products={likelyProducts} />

        <Footer />
      </div>
    </>
  );
};

export default ProductVariantPage;
