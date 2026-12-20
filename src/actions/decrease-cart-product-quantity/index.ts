"use server";

import { and, eq, gt, lte, sql } from "drizzle-orm";
import { headers } from "next/headers";
import z from "zod";

import { db } from "@/db";
import { cartItemTable } from "@/db/schema";
import { auth } from "@/lib/auth";

import { decreaseCartProductQuantitySchema } from "./schema";

export const decreaseCartProductQuantity = async (
  data: z.infer<typeof decreaseCartProductQuantitySchema>,
) => {
  const input = decreaseCartProductQuantitySchema.parse(data);
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  const cartItem = await db.query.cartItemTable.findFirst({
    where: (cartItem, { eq }) => eq(cartItem.id, input.cartItemId),
    with: {
      cart: true,
    },
  });
  if (!cartItem) {
    throw new Error("Cart item not found");
  }
  const cartDoesNotBelongToUser = cartItem.cart.userId !== session.user.id;
  if (cartDoesNotBelongToUser) {
    throw new Error("Unauthorized");
  }
  const [decreased] = await db
    .update(cartItemTable)
    .set({ quantity: sql`${cartItemTable.quantity} - 1` })
    .where(
      and(eq(cartItemTable.id, cartItem.id), gt(cartItemTable.quantity, 1)),
    )
    .returning({ id: cartItemTable.id });
  if (decreased) {
    return;
  }
  await db
    .delete(cartItemTable)
    .where(
      and(eq(cartItemTable.id, cartItem.id), lte(cartItemTable.quantity, 1)),
    );
};