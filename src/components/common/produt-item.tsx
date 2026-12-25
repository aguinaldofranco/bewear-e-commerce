import { cn } from "cn";
import Image from "next/image";
import Link from "next/link";

import { productTable, productVariantTable } from "@/db/schema";
import formatCentsToUSD from "@/helpers/money";

interface ProductItemProps {
  product: typeof productTable.$inferSelect & {
    variants: (typeof productVariantTable.$inferSelect)[];
  };
  textContainerClasseName?: string;
  tabIndex?: number;
}

const ProductItem = ({
  product,
  textContainerClasseName,
  tabIndex,
}: ProductItemProps) => {
  const firstVariant = product.variants[0];
  return (
    <Link
      href={`/product-variant/${firstVariant.slug}`}
      className="flex flex-col gap-4"
      tabIndex={tabIndex}
    >
      <Image
        src={firstVariant.imageUrl}
        alt={firstVariant.name}
        width={0}
        height={0}
        sizes="(min-width: 1024px) 25vw, 100vw"
        className="h-auto w-full rounded-3xl"
      />
      <div
        className={cn(
          "flex max-w-[200px] flex-col gap-1 lg:max-w-full",
          textContainerClasseName,
        )}
      >
        <p className="truncate text-sm font-medium">{product.name}</p>
        <p className="text-muted-foreground truncate text-xs font-medium">
          {product.description}
        </p>
        <p className="truncate text-sm font-semibold">
          {formatCentsToUSD(firstVariant.priceInCents)}
        </p>
      </div>
    </Link>
  );
};

export default ProductItem;
