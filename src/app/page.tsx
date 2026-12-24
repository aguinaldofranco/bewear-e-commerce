import { desc } from "drizzle-orm";
import Image from "next/image";

import CategorySelector from "@/components/common/category-selector";
import Footer from "@/components/common/footer";
import { Header } from "@/components/common/header";
import ProductList from "@/components/common/product-list";
import { db } from "@/db";
import { productTable } from "@/db/schema";
import { getBestSellingProducts } from "@/helpers/best-selling-products";

export const revalidate = 3600;

const PRODUCTS_PER_LIST = 10;

export default async function Home() {
  const bestSellingProducts = await getBestSellingProducts(PRODUCTS_PER_LIST);

  const categories = await db.query.categoryTable.findMany({});

  const newlyCreatedProducts = await db.query.productTable.findMany({
    orderBy: [desc(productTable.createdAt), desc(productTable.id)],
    limit: PRODUCTS_PER_LIST,
    with: {
      variants: true,
    },
  });

  return (
    <>
      <Header />
      <div className="space-y-6">
        <div className="px-5">
          <Image
            src="/banner-01.png"
            alt="Leve uma vida com  ESTILO"
            width={0}
            height={0}
            sizes="100vw"
            className="h-auto w-full"
          />
        </div>

        <ProductList
          title="Produtos mais vendidos"
          products={bestSellingProducts}
          autoScroll
        />

        <div className="px-5">
          <CategorySelector categories={categories} />
        </div>

        <div className="px-5">
          <Image
            src="/banner-02.png"
            alt="Seja autêntico, seja você mesmo"
            width={0}
            height={0}
            sizes="100vw"
            className="aspect-[393/460] h-auto w-full object-cover object-top"
          />
        </div>

        <ProductList
          title="Novos Produtos"
          products={newlyCreatedProducts}
          autoScroll
        />
        <Footer />
      </div>
    </>
  );
}
