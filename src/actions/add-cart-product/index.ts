"use server";

import { sql } from "drizzle-orm";
import { headers } from "next/headers";

import { db } from "@/db";
import { cartItemTable, cartTable } from "@/db/schema";
import { auth } from "@/lib/auth";

import { AddProductToCartSchema, addProductToCartSchema } from "./schema";

export const addProductToCart = async (data: AddProductToCartSchema) => {
  const input = addProductToCartSchema.parse(data);
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  const productVariant = await db.query.productVariantTable.findFirst({
    where: (productVariant, { eq }) =>
      eq(productVariant.id, input.productVariantId),
  });
  if (!productVariant) {
    throw new Error("Product variant not found");
  }
  const [cart] = await db
    .insert(cartTable)
    .values({ userId: session.user.id })
    .onConflictDoUpdate({
      target: cartTable.userId,
      set: { userId: sql`excluded.user_id` },
    })
    .returning({ id: cartTable.id });
  await db
    .insert(cartItemTable)
    .values({
      cartId: cart.id,
      productVariantId: input.productVariantId,
      quantity: input.quantity,
    })
    .onConflictDoUpdate({
      target: [cartItemTable.cartId, cartItemTable.productVariantId],
      set: { quantity: sql`${cartItemTable.quantity} + excluded.quantity` },
    });
};
