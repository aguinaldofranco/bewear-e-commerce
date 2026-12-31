"use client";

import { useQuery } from "@tanstack/react-query";
import { ShoppingBasketIcon } from "lucide-react";
import Link from "next/link";

import getCart from "@/actions/get-cart";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import formatCentsToUSD from "@/helpers/money";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import CartItem from "./cart-item";

export default function Cart() {
  const { data: cart } = useQuery({
    queryKey: ["cart"],
    queryFn: () => getCart(),
  });
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon">
          <ShoppingBasketIcon />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[90%]">
        <SheetHeader>
          <SheetTitle>Carrinho</SheetTitle>
        </SheetHeader>

        {cart && cart.items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-5 pb-5 text-center">
            <ShoppingBasketIcon className="text-muted-foreground size-12" />
            <div className="space-y-1">
              <p className="font-semibold">Seu carrinho está vazio</p>
              <p className="text-muted-foreground text-sm">
                Adicione produtos para vê-los aqui.
              </p>
            </div>
            <SheetClose asChild>
              <Button className="rounded-full" asChild>
                <Link href="/">Continuar comprando</Link>
              </Button>
            </SheetClose>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col px-5 pb-5">
            <div className="min-h-0 flex-1">
              <ScrollArea className="h-full">
                <div className="flex flex-col gap-8 pr-4">
                  {cart?.items.map((item) => (
                    <CartItem
                      key={item.id}
                      id={item.id}
                      productVariantId={item.productVariant.id}
                      productName={item.productVariant.product.name}
                      categoryName={item.productVariant.product.category.name}
                      productVariantColor={item.productVariant.color}
                      productVariantImageUrl={item.productVariant.imageUrl}
                      productVariantPriceInCents={
                        item.productVariant.priceInCents
                      }
                      quantity={item.quantity}
                    />
                  ))}
                </div>
              </ScrollArea>
            </div>

            {cart?.items && cart?.items.length > 0 && (
              <div className="flex shrink-0 flex-col gap-4">
                <Separator />

                <div className="flex items-center justify-between text-xs font-medium">
                  <p>Subtotal</p>
                  <p>{formatCentsToUSD(cart?.totalPriceInCents ?? 0)}</p>
                </div>

                <Separator />

                <div className="flex items-center justify-between text-xs font-medium">
                  <p>Entrega</p>
                  <p>GRÁTIS</p>
                </div>

                <Separator />

                <div className="flex items-center justify-between text-xs font-medium">
                  <p>Total</p>
                  <p>{formatCentsToUSD(cart?.totalPriceInCents ?? 0)}</p>
                </div>
                <Button className="mt-5 rounded-full" asChild>
                  <Link href="/cart/identification">Finalizar compra</Link>
                </Button>
              </div>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
