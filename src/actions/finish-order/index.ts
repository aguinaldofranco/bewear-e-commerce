"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { cartTable, orderItemTable, orderTable } from "@/db/schema";
import { auth } from "@/lib/auth";

type OrderItemPayload = Omit<typeof orderItemTable.$inferInsert, "orderId">;

const hasSameItems = (
  orderItems: OrderItemPayload[],
  cartItems: OrderItemPayload[],
) =>
  orderItems.length === cartItems.length &&
  cartItems.every((cartItem) =>
    orderItems.some(
      (orderItem) =>
        orderItem.productVariantId === cartItem.productVariantId &&
        orderItem.quantity === cartItem.quantity &&
        orderItem.priceInCents === cartItem.priceInCents,
    ),
  );

export const finishOrder = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    throw new Error("Unauthorized");
  }

  const orderId = await db.transaction(async (tx) => {
    const [lockedCart] = await tx
      .select({ id: cartTable.id })
      .from(cartTable)
      .where(eq(cartTable.userId, session.user.id))
      .for("update");
    if (!lockedCart) {
      throw new Error("Cart not found");
    }
    const cart = await tx.query.cartTable.findFirst({
      where: eq(cartTable.id, lockedCart.id),
      with: {
        shippingAddress: true,
        items: {
          with: {
            productVariant: true,
          },
        },
      },
    });
    if (!cart) {
      throw new Error("Cart not found");
    }
    const shippingAddress = cart.shippingAddress;
    if (!shippingAddress) {
      throw new Error("Shipping address not found");
    }
    const totalPriceInCents = cart.items.reduce(
      (acc, item) => acc + item.productVariant.priceInCents * item.quantity,
      0,
    );
    const itemsPayload: OrderItemPayload[] = cart.items.map((item) => ({
      productVariantId: item.productVariant.id,
      quantity: item.quantity,
      priceInCents: item.productVariant.priceInCents,
    }));

    const pendingOrders = await tx.query.orderTable.findMany({
      where: and(
        eq(orderTable.userId, session.user.id),
        eq(orderTable.status, "pending"),
        eq(orderTable.shippingAddressId, shippingAddress.id),
        eq(orderTable.totalPriceInCents, totalPriceInCents),
      ),
      with: { items: true },
    });
    const existingOrder = pendingOrders.find((order) =>
      hasSameItems(order.items, itemsPayload),
    );
    if (existingOrder) {
      return existingOrder.id;
    }

    const [order] = await tx
      .insert(orderTable)
      .values({
        email: shippingAddress.email,
        zipCode: shippingAddress.zipCode,
        country: shippingAddress.country,
        phone: shippingAddress.phone,
        city: shippingAddress.city,
        complement: shippingAddress.complement,
        neighborhood: shippingAddress.neighborhood,
        number: shippingAddress.number,
        recipientName: shippingAddress.recipientName,
        state: shippingAddress.state,
        street: shippingAddress.street,
        userId: session.user.id,
        totalPriceInCents,
        shippingAddressId: shippingAddress.id,
      })
      .returning();
    if (!order) {
      throw new Error("Failed to create order");
    }
    await tx
      .insert(orderItemTable)
      .values(itemsPayload.map((item) => ({ ...item, orderId: order.id })));
    return order.id;
  });

  return { orderId };
};
