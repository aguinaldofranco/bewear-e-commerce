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

export interface PaymentProvider {
  name: PaymentProviderName;
  createCheckout(input: CreateCheckoutInput): Promise<CheckoutSession>;
}
