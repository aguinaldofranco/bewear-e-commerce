import { stripeProvider } from "./stripe";
import type { PaymentProvider } from "./types";

export const paymentProvider: PaymentProvider = stripeProvider;

export { confirmPayment } from "./confirm-payment";
export { stripeProvider } from "./stripe";
export type * from "./types";
