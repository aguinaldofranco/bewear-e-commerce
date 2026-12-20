import Stripe from "stripe";

import type {
  CreateCheckoutInput,
  PaymentProvider,
  WebhookResult,
} from "./types";

const getStripeClient = () => {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecretKey) {
    throw new Error("Stripe secret key is not set");
  }
  return new Stripe(stripeSecretKey);
};

const createCheckout = async ({ orderId, items }: CreateCheckoutInput) => {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!appUrl) {
    throw new Error("Application URL is not set");
  }
  const stripe = getStripeClient();
  const checkoutSession = await stripe.checkout.sessions.create(
    {
      payment_method_types: ["card"],
      mode: "payment",
      success_url: `${appUrl}/checkout/success`,
      cancel_url: `${appUrl}/checkout/error`,
      metadata: {
        orderId,
      },
      line_items: items.map((item) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: item.name,
            description: item.description,
            images: [item.imageUrl],
          },
          unit_amount: item.unitAmountInCents,
        },
        quantity: item.quantity,
      })),
    },
    { idempotencyKey: `checkout-${orderId}` },
  );
  return { id: checkoutSession.id };
};

const parseWebhook = async (request: Request): Promise<WebhookResult> => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!process.env.STRIPE_SECRET_KEY || !webhookSecret) {
    return {
      ok: false,
      status: 500,
      error: "Stripe webhook is not configured",
    };
  }
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return {
      ok: false,
      status: 400,
      error: "Missing stripe-signature header",
    };
  }
  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = getStripeClient().webhooks.constructEvent(
      payload,
      signature,
      webhookSecret,
    );
  } catch {
    return { ok: false, status: 400, error: "Invalid signature" };
  }
  if (event.type !== "checkout.session.completed") {
    return { ok: true, eventId: event.id, kind: "ignored" };
  }
  const orderId = event.data.object.metadata?.orderId;
  if (!orderId) {
    return {
      ok: false,
      status: 400,
      error: "Missing orderId in session metadata",
    };
  }
  return { ok: true, eventId: event.id, kind: "payment_succeeded", orderId };
};

export const stripeProvider: PaymentProvider = {
  name: "stripe",
  createCheckout,
  parseWebhook,
};
