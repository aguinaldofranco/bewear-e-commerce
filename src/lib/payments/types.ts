export type PaymentProviderName = "stripe" | "appypay";

export type CheckoutItem = {
  name: string;
  description: string;
  imageUrl: string;
  unitAmountInCents: number;
  quantity: number;
};

export type CreateCheckoutInput = {
  orderId: string;
  items: CheckoutItem[];
};

export type CheckoutSession = {
  id: string;
};

export type WebhookResult =
  | { ok: false; status: 400 | 500; error: string }
  | { ok: true; eventId: string; kind: "payment_succeeded"; orderId: string }
  | { ok: true; eventId: string; kind: "ignored" };

export interface PaymentProvider {
  name: PaymentProviderName;
  createCheckout(input: CreateCheckoutInput): Promise<CheckoutSession>;
  parseWebhook(request: Request): Promise<WebhookResult>;
}
