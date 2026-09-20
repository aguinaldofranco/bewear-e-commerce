import Image from "next/image";

import Footer from "@/components/common/footer";
import { Header } from "@/components/common/header";
import ProductList from "@/components/common/product-list";
import { db } from "@/db";

export default  async  function Home() {

  const products = await db.query.productTable.findMany({
    with:{
      variants: true,
    }
  })
  console.log(products)
  return (
    <>
      <Header />
      <div className="px-5 space-y-6">
        <Image
          src="/banner-01.png"
          alt="Leve uma vida com  ESTILO"
          width={0}
          height={0}
          sizes="100vw"
          className="h-auto w-full"
        />

<ProductList title="Produtos mais vendidos" products={products} />
        <Image
          src="/banner-02.png"
          alt="Seja autêntico, seja você mesmo"
          width={0}
          height={0}
          sizes="100vw"
          className="h-auto w-full"
        />
      </div>
      <Footer />
    </>
  );
}
