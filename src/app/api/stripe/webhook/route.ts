import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { cartTable, orderTable, processedWebhookEventTable } from "@/db/schema";
import { stripeProvider } from "@/lib/payments/stripe";

export const POST = async (request: Request) => {
  const result = await stripeProvider.parseWebhook(request);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }
  if (result.kind === "payment_succeeded") {
    const { eventId, orderId } = result;
    await db.transaction(async (tx) => {
      const [newEvent] = await tx
        .insert(processedWebhookEventTable)
        .values({ eventId, provider: stripeProvider.name })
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
