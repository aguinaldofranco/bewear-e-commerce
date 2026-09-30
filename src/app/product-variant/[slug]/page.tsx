import { eq } from "drizzle-orm";
import Image from "next/image";
import { notFound } from "next/navigation";

import Footer from "@/components/common/footer";
import { Header } from "@/components/common/header";
import ProductList from "@/components/common/product-list";
import { Button } from "@/components/ui/button";
import { db } from "@/db";
import { productTable, productVariantTable } from "@/db/schema";
import formatCentsToAO from "@/helpers/money";

import ProductAction from "./componets/product-action";
import VarianteSelector from "./componets/variant-selector";

interface ProductVariantPageProps {
  params: Promise<{ slug: string }>;
}


const ProductvariantPage = async ({ params }: ProductVariantPageProps) => {
  const { slug } = await params;
  const productVariant = await db.query.productVariantTable.findFirst({
    where: eq(productVariantTable.slug, slug),
    with: { product: {
      with: {
        variants: true
      }
    } },
  });
  if (!productVariant) {
    return notFound();
  }
  const likelyproducts = await db.query.productTable.findMany({
    where: eq(productTable.categoryId, productVariant.product.categoryId),
    with: {
      variants: true,
    },
  });
  return (
    <>
      <Header />
      <div className="flex flex-col space-y-6 px-5">
        <Image
          src={productVariant.imageUrl}
          alt={productVariant.name}
          width={0}
          height={0}
          sizes="100vw"
          className="h-auto w-full"
        />

        <VarianteSelector selectedVariantSlug={productVariant.slug}  variants={productVariant.product.variants}/>
        <ProductAction/>
        <h2 className="text-lg font-semibold">{productVariant.product.name}</h2>
        <h3 className="text-muted-foreground text-sm">
          {productVariant.name}{" "}
        </h3>
        <h3 className="text-lg font-semibold">
          {formatCentsToAO(productVariant.priceInCents)}
        </h3>
        <div className="flex flex-col space-y-4">
          <Button className="rounded-full" variant="outline"> Adiconar à sacola</Button>
          <Button className="rounded-full" size="lg" > Comprar agora</Button>
        </div>
        <p className="text-sm">
            {productVariant.product.description}
        </p>

        <ProductList title="Talvez você gosta" products={likelyproducts} />
      </div>
      <Footer/>
    </>
  );
};

export default ProductvariantPage;
