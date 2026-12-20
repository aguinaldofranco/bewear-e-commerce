import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { cartTable, orderTable, processedWebhookEventTable } from "@/db/schema";

import type { PaymentProviderName } from "./types";

type ConfirmPaymentInput = {
  provider: PaymentProviderName;
  eventId: string;
  orderId: string;
};

export const confirmPayment = async ({
  provider,
  eventId,
  orderId,
}: ConfirmPaymentInput) => {
  await db.transaction(async (tx) => {
    const [newEvent] = await tx
      .insert(processedWebhookEventTable)
      .values({ eventId, provider })
      .onConflictDoNothing()
      .returning({ eventId: processedWebhookEventTable.eventId });
    if (!newEvent) {
      return;
    }
    const [order] = await tx
      .update(orderTable)
      .set({ status: "paid" })
      .where(and(eq(orderTable.id, orderId), eq(orderTable.status, "pending")))
      .returning({ userId: orderTable.userId });
    if (!order) {
      return;
    }
    await tx.delete(cartTable).where(eq(cartTable.userId, order.userId));
  });
};
