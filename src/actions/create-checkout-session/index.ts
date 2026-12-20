"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";

import { db } from "@/db";
import { orderItemTable, orderTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { stripeProvider } from "@/lib/payments/stripe";

import {
  type CreateCheckoutSessionSchema,
  createCheckoutSessionSchema,
} from "./schema";

const createCheckoutSession = async (data: CreateCheckoutSessionSchema) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const { orderId } = createCheckoutSessionSchema.parse(data);
  const order = await db.query.orderTable.findFirst({
    where: eq(orderTable.id, orderId),
  });
  if (!order) {
    throw new Error("Order not found");
  }
  if (order.userId !== session.user.id) {
    throw new Error("Unauthorized");
  }
  if (order.status !== "pending") {
    throw new Error("Order is not pending");
  }

  const orderItems = await db.query.orderItemTable.findMany({
    where: eq(orderItemTable.orderId, orderId),
    with: {
      productVariant: { with: { product: true } },
    },
  });
  if (orderItems.length === 0) {
    throw new Error("Order has no items");
  }

  return stripeProvider.createCheckout({
    orderId,
    items: orderItems.map((orderItem) => ({
      name: `${orderItem.productVariant.product.name} - ${orderItem.productVariant.name}`,
      description: orderItem.productVariant.product.description,
      imageUrl: orderItem.productVariant.imageUrl,
      unitAmountInCents: orderItem.priceInCents,
      quantity: orderItem.quantity,
    })),
  });
};

export default createCheckoutSession;
