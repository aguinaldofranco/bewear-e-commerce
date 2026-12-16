import Image from "next/image";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import formatCentsToUSD from "@/helpers/money";

interface CartSummaryProps {
  subtotalInCents: number;
  totalInCents: number;
  products: {
    id: string;
    name: string;
    variantName: string;
    quantity: number;
    priceInCents: number;
    imageUrl: string;
  }[];
}

const CartSummary = ({
  subtotalInCents,
  totalInCents,
  products,
}: CartSummaryProps) => (
  <Card>
    <CardHeader>
      <CardTitle>Resumo do pedido</CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      {products.map((product) => (
        <div key={product.id} className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Image
              src={product.imageUrl}
              alt={product.name}
              width={56}
              height={56}
              className="rounded-md"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{product.name}</p>
              <p className="text-muted-foreground text-xs">
                {product.variantName} · {product.quantity} un.
              </p>
            </div>
          </div>
          <p className="shrink-0 text-sm font-medium">
            {formatCentsToUSD(product.priceInCents * product.quantity)}
          </p>
        </div>
      ))}

      <div className="space-y-2 border-t pt-4 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatCentsToUSD(subtotalInCents)}</span>
        </div>
        <div className="flex justify-between">
          <span>Entrega</span>
          <span>GRÁTIS</span>
        </div>
        <div className="flex justify-between font-semibold">
          <span>Total</span>
          <span>{formatCentsToUSD(totalInCents)}</span>
        </div>
      </div>
    </CardContent>
  </Card>
);

export default CartSummary;
