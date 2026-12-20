"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import Stripe from "stripe";

import { db } from "@/db";
import { orderItemTable, orderTable } from "@/db/schema";
import { auth } from "@/lib/auth";

import {
  type CreateCheckoutSessionSchema,
  createCheckoutSessionSchema,
} from "./schema";

const createCheckoutSession = async (data: CreateCheckoutSessionSchema) => {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!stripeSecretKey) {
    throw new Error("Stripe secret key is not set");
  }
  if (!appUrl) {
    throw new Error("Application URL is not set");
  }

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

  const stripe = new Stripe(stripeSecretKey);

  const checkoutSession = await stripe.checkout.sessions.create(
    {
      payment_method_types: ["card"],
      mode: "payment",
      success_url: `${appUrl}/checkout/success`,
      cancel_url: `${appUrl}/checkout/error`,
      metadata: {
        orderId,
      },
      line_items: orderItems.map((orderItem) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: `${orderItem.productVariant.product.name} - ${orderItem.productVariant.name}`,
            description: orderItem.productVariant.product.description,
            images: [orderItem.productVariant.imageUrl],
          },
          unit_amount: orderItem.priceInCents,
        },
        quantity: orderItem.quantity,
      })),
    },
    { idempotencyKey: `checkout-${orderId}` },
  );

  return { id: checkoutSession.id };
};

export default createCheckoutSession;
