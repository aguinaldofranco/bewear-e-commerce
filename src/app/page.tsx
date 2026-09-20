import { desc } from "drizzle-orm";
import Image from "next/image";

import CategorySelector from "@/components/common/category-selector";
import Footer from "@/components/common/footer";
import { Header } from "@/components/common/header";
import ProductList from "@/components/common/product-list";
import { db } from "@/db";
import { productTable } from "@/db/schema";

export default async function Home() {
  const products = await db.query.productTable.findMany({
    with: {
      variants: true,
    },
  });

  const categories = await db.query.categoryTable.findMany({});

  const newlyCreatedProducts = await db.query.productTable.findMany({
    orderBy: [desc(productTable.createdAt)],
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

<div className="flex flex-col space-y-6">
    <h3 className="px-5 font-semibold "> Marcas parceiras</h3>
        <div className="flex w-full gap-4 overflow-x-auto px-5 [&::-webkit-scrollbar]:hidden">
          <Image src="/adidas.png" alt="adidas" width={200} height={100} />
          <Image src="/nike.png" alt="nike" width={200} height={100} />
          <Image src="/puma.png" alt="puma" width={200} height={100} />
          <Image src="/newbalance.png" alt="New Balance" width={200} height={100}
          />
        </div>
</div>


        <ProductList title="Produtos mais vendidos" products={products} />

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
            className="h-auto w-full"
          />
        </div>

        <ProductList products={newlyCreatedProducts} title="Novos Produtos" />
        <Footer />
      </div>
    </>
  );
}
