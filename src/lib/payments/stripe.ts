import Stripe from "stripe";

import type { CreateCheckoutInput, PaymentProvider } from "./types";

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

export const stripeProvider: PaymentProvider = {
  name: "stripe",
  createCheckout,
};
