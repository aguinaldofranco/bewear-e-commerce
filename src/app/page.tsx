import { desc } from "drizzle-orm";

import Banner from "@/components/common/banner";
import CategorySelector from "@/components/common/category-selector";
import Footer from "@/components/common/footer";
import { Header } from "@/components/common/header";
import ProductList from "@/components/common/product-list";
import { db } from "@/db";
import { productTable } from "@/db/schema";
import { getBestSellingProducts } from "@/helpers/best-selling-products";

export const revalidate = 3600;

const PRODUCTS_PER_LIST = 10;
const BANNER_CATEGORY_SLUG = "jaquetas-moletons";

export default async function Home() {
  const bestSellingProducts = await getBestSellingProducts(PRODUCTS_PER_LIST);

  const categories = await db.query.categoryTable.findMany({});
  const bannerCategory = categories.find(
    ({ slug }) => slug === BANNER_CATEGORY_SLUG,
  );
  const bannerLink = bannerCategory && {
    href: `/category/${bannerCategory.slug}`,
    label: `Comprar ${bannerCategory.name}`,
  };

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
      <div className="space-y-6 lg:space-y-12">
        <div className="page-container">
          <Banner
            mobileSrc="/banner-01.png"
            desktopSrc="/banner-1-desktop.png"
            alt="Leve uma vida com estilo"
            priority
            link={bannerLink}
          />
        </div>

        <ProductList
          title="Produtos mais vendidos"
          products={bestSellingProducts}
          autoScroll
        />

        <div className="page-container space-y-6">
          <h3 className="font-semibold lg:text-xl">Categorias</h3>
          <CategorySelector categories={categories} />
        </div>

        <div className="page-container">
          <Banner
            mobileSrc="/banner-02.png"
            desktopSrc="/banner-2-desktop.png"
            alt="Seja autêntico, seja você mesmo"
            className="aspect-[393/460] object-cover object-top"
            link={bannerLink}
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
