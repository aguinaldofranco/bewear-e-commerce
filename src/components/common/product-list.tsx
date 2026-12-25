"use client";

import { cn } from "cn";

import { productTable, productVariantTable } from "@/db/schema";

import ProductItem from "./produt-item";

interface ProductListProps {
  title: string;
  products: (typeof productTable.$inferSelect & {
    variants: (typeof productVariantTable.$inferSelect)[];
  })[];
  autoScroll?: boolean;
}

const ProductList = ({
  title,
  products,
  autoScroll = false,
}: ProductListProps) => {
  return (
    <div className="space-y-6">
      <h3 className="page-container font-semibold lg:text-xl">{title}</h3>
      {autoScroll ? (
        <div className="w-full overflow-hidden motion-reduce:overflow-x-auto">
          <div
            className="animate-marquee flex w-max min-w-[200%] focus-within:[animation-play-state:paused] hover:[animation-play-state:paused] motion-reduce:min-w-full motion-reduce:animate-none"
            style={{ animationDuration: `${products.length * 4}s` }}
          >
            {[false, true].map((isCopy) => (
              <div
                key={String(isCopy)}
                aria-hidden={isCopy}
                className={cn(
                  "flex flex-1 justify-around gap-4 pr-4",
                  isCopy && "motion-reduce:hidden",
                )}
              >
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="w-[200px] shrink-0 lg:w-[260px]"
                  >
                    <ProductItem
                      product={product}
                      tabIndex={isCopy ? -1 : undefined}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="page-container flex gap-4 overflow-x-auto [&::-webkit-scrollbar]:hidden">
          {products.map((product) => (
            <div key={product.id} className="lg:w-[260px] lg:shrink-0">
              <ProductItem product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductList;
