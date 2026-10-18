
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { decreaseCartProductQuantity } from "@/actions/decrease-cart-product-quantity";

import { getUseCartQueryKey } from "../queries/use-cart";

export const getDecreasecartProductMutationKey = (cartItemId: string) => ["decrease-cart-product-quantity", cartItemId] as const;
 
export const useDecreaseCartProductQuantityFromCart = (cartItemId: string) => {
const queryClient = useQueryClient();
    return useMutation({
        mutationKey: getDecreasecartProductMutationKey(cartItemId),
        mutationFn: () => decreaseCartProductQuantity({cartItemId: cartItemId}),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getUseCartQueryKey});
        }
      });
}