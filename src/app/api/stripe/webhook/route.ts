import { NextResponse } from "next/server";

import { confirmPayment } from "@/lib/payments/confirm-payment";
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
    await confirmPayment({
      provider: stripeProvider.name,
      eventId: result.eventId,
      orderId: result.orderId,
    });
  }
  return NextResponse.json({ received: true });
};
