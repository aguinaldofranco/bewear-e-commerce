type PricedCartItem = {
  quantity: number;
  productVariant: { priceInCents: number };
};

export const calculateCartTotalInCents = (items: PricedCartItem[]) =>
  items.reduce(
    (acc, item) => acc + item.productVariant.priceInCents * item.quantity,
    0,
  );
