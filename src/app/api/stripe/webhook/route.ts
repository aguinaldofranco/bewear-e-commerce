import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import Stripe from "stripe";

import { db } from "@/db";
import { cartTable, orderTable, processedWebhookEventTable } from "@/db/schema";

export const POST = async (request: Request) => {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured" },
      { status: 500 },
    );
  }
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 },
    );
  }
  const text = await request.text();
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      text,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (!orderId) {
      return NextResponse.json(
        { error: "Missing orderId in session metadata" },
        { status: 400 },
      );
    }
    await db.transaction(async (tx) => {
      const [newEvent] = await tx
        .insert(processedWebhookEventTable)
        .values({ eventId: event.id, provider: "stripe" })
        .onConflictDoNothing()
        .returning({ eventId: processedWebhookEventTable.eventId });
      if (!newEvent) {
        return;
      }
      const [order] = await tx
        .update(orderTable)
        .set({ status: "paid" })
        .where(
          and(eq(orderTable.id, orderId), eq(orderTable.status, "pending")),
        )
        .returning({ userId: orderTable.userId });
      if (!order) {
        return;
      }
      await tx.delete(cartTable).where(eq(cartTable.userId, order.userId));
    });
  }

  return NextResponse.json({ received: true });
};
