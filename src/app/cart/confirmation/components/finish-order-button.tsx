"use client";

import { loadStripe } from "@stripe/stripe-js";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import createCheckoutSession from "@/actions/create-checkout-session";
import { Button } from "@/components/ui/button";
import { useFinishOrder } from "@/hooks/mutations/use-finish-order";

const FinishOrderButton = () => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const finishOrderMutation = useFinishOrder();
  const handleFinishOrder = async () => {
    setIsSubmitting(true);
    try {
      const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
      if (!publishableKey?.startsWith("pk_")) {
        throw new Error(
          "Stripe publishable key is invalid. Configure a key that starts with pk_.",
        );
      }

      const { orderId } = await finishOrderMutation.mutateAsync();
      const checkoutSession = await createCheckoutSession({ orderId });
      const stripe = await loadStripe(publishableKey);
      if (!stripe) {
        throw new Error("Failed to load Stripe");
      }

      const result = await stripe.redirectToCheckout({
        sessionId: checkoutSession.id,
      });
      if (result?.error) {
        throw result.error;
      }
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes("Shipping address not found")
      ) {
        toast.error("Selecione uma morada de entrega para continuar.");
        router.push("/cart/identification");
        return;
      }

      console.error(error);
      toast.error("Não foi possível iniciar o pagamento. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Button
      className="w-full rounded-full"
      size="lg"
      onClick={handleFinishOrder}
      disabled={isSubmitting}
    >
      {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
      Finalizar compra
    </Button>
  );
};

export default FinishOrderButton;
