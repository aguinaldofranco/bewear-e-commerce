import { asc, desc, eq, inArray, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  orderItemTable,
  orderTable,
  productTable,
  productVariantTable,
} from "@/db/schema";

export const getBestSellingProducts = async (limit: number) => {
  const unitsSold = sql`coalesce(sum(${orderItemTable.quantity}) filter (where ${orderTable.status} = 'paid'), 0)`;

  const ranking = await db
    .select({ id: productTable.id })
    .from(productTable)
    .innerJoin(
      productVariantTable,
      eq(productVariantTable.productId, productTable.id),
    )
    .leftJoin(
      orderItemTable,
      eq(orderItemTable.productVariantId, productVariantTable.id),
    )
    .leftJoin(orderTable, eq(orderTable.id, orderItemTable.orderId))
    .groupBy(productTable.id)
    .orderBy(desc(unitsSold), asc(productTable.createdAt), asc(productTable.id))
    .limit(limit);

  const rankedIds = ranking.map(({ id }) => id);

  const products = await db.query.productTable.findMany({
    where: inArray(productTable.id, rankedIds),
    with: {
      variants: true,
    },
  });

  return products.sort(
    (a, b) => rankedIds.indexOf(a.id) - rankedIds.indexOf(b.id),
  );
};
