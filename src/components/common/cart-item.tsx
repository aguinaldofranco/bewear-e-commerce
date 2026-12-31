import {useMutation, useQueryClient } from "@tanstack/react-query";
import { MinusIcon, PlusIcon, TrashIcon } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

import { addProductToCart } from "@/actions/add-cart-product";
import { decreaseCartProductQuantity } from "@/actions/decrease-cart-product-quantity";
import { removeProductFromCart } from "@/actions/remove-cart-product";
import formatCentsToUSD from "@/helpers/money";

import { Button } from "../ui/button";

interface CartItemProps {
  id: string;
  productName: string;
  productVariantId: string;
  productVariantColor: string;
  categoryName: string;
  productVariantImageUrl: string;
  productVariantPriceInCents: number;
  quantity: number;
}
const CartItem = ({
  id,
  productName,
  productVariantId,
  productVariantColor,
  categoryName,
  productVariantImageUrl,
  productVariantPriceInCents,
  quantity,
}: CartItemProps) => {
  const queryClient = useQueryClient();
  const removeProductFromCartMutation = useMutation({
    mutationKey: ["remove-cart-product"],
    mutationFn: ()=> removeProductFromCart({cartItemId: id}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    }
  })
  const decreaseCartProductQuantityMutation = useMutation({
    mutationKey: ["decrease-cart-product-quantity"],
    mutationFn: () => decreaseCartProductQuantity({cartItemId: id}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    }
  });
  const increaseCartProductQuantityMutation = useMutation({
    mutationKey: ["increase-cart-product-quantity"],
    mutationFn: () => addProductToCart({ productVariantId, quantity: 1 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
  const handleDeleteClick = () => {
    removeProductFromCartMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("producto removido do carrinho com sucesso");
      },
      onError: () => {
        toast.error("erro ao remover produto do carrinho");
      },
    });
  };
  const handleDecreaseQuantity = () => {
    decreaseCartProductQuantityMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("quantidade do produto diminuida com sucesso");
      },
      onError: () => {
        toast.error("erro ao diminuir a quantidade do produto");
      },
    });
  };
  const handleIncreaseQuantityClick = () => {
    increaseCartProductQuantityMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("quantidade do produto aumentada com sucesso");
      },
      onError: () => {
        toast.error("erro ao aumentar a quantidade do produto");
      },
    });
  };

  return (
    <div className="flex items-center gap-3 sm:gap-4" data-id={id}>
      <Image
        src={productVariantImageUrl}
        alt={`${productName} - ${productVariantColor}`}
        width={78}
        height={78}
        className="size-[78px] shrink-0 rounded-lg object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-sm font-semibold">{productName}</p>
            <p className="text-muted-foreground text-xs font-medium">
              Cor: {productVariantColor}
            </p>
            <p className="text-muted-foreground text-xs">{categoryName}</p>
          </div>
          <Button
            className="shrink-0"
            variant="outline"
            size="icon"
            onClick={handleDeleteClick}
          >
            <TrashIcon />
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex w-[88px] shrink-0 items-center justify-between rounded-lg border p-1">
            <Button className="h-4 w-4" variant="ghost" onClick={handleDecreaseQuantity}>
              <MinusIcon />
            </Button>
            <p className="text-xs font-medium">{quantity}</p>
            <Button className="h-4 w-4" variant="ghost" onClick={handleIncreaseQuantityClick}>
              <PlusIcon />
            </Button>
          </div>
          <p className="text-sm font-bold whitespace-nowrap">
            {formatCentsToUSD(productVariantPriceInCents)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
