import { describe, expect, it } from "vitest";

import { addProductToCart } from "@/actions/add-cart-product";
import { decreaseCartProductQuantity } from "@/actions/decrease-cart-product-quantity";
import { finishOrder } from "@/actions/finish-order";
import getCart from "@/actions/get-cart";

import {
  createTestVariant,
  findCartItemsOfUser,
  findCartsOfUser,
  findOrdersOfUser,
  insertCart,
  insertCartItem,
  insertShippingAddress,
} from "./helpers/db";
import { signInAs } from "./helpers/session";

const ROUNDS = 5;

describe("race conditions", () => {
  it("abrir o carrinho duas vezes em simultâneo cria um só carrinho", async () => {
    for (let round = 0; round < ROUNDS; round++) {
      const user = await signInAs();

      await Promise.allSettled([getCart(), getCart()]);

      expect(await findCartsOfUser(user.id)).toHaveLength(1);
    }
  });

  it("adicionar dois produtos diferentes em simultâneo a um cliente sem carrinho cria um só carrinho com as duas linhas", async () => {
    for (let round = 0; round < ROUNDS; round++) {
      const user = await signInAs();
      const { variant: first } = await createTestVariant();
      const { variant: second } = await createTestVariant();

      await Promise.allSettled([
        addProductToCart({ productVariantId: first.id, quantity: 1 }),
        addProductToCart({ productVariantId: second.id, quantity: 1 }),
      ]);

      const carts = await findCartsOfUser(user.id);
      expect(carts).toHaveLength(1);
      expect(carts[0].items).toHaveLength(2);
    }
  });

  it("adicionar o mesmo produto em simultâneo a um carrinho que já o tem soma as duas quantidades", async () => {
    for (let round = 0; round < ROUNDS; round++) {
      const user = await signInAs();
      const { variant } = await createTestVariant();
      const cart = await insertCart(user.id);
      await insertCartItem(cart.id, variant.id, 1);

      await Promise.allSettled([
        addProductToCart({ productVariantId: variant.id, quantity: 1 }),
        addProductToCart({ productVariantId: variant.id, quantity: 1 }),
      ]);

      const items = await findCartItemsOfUser(user.id);
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(3);
    }
  });

  it("diminuir duas vezes em simultâneo uma linha com quantidade 2 remove a linha", async () => {
    for (let round = 0; round < ROUNDS; round++) {
      const user = await signInAs();
      const { variant } = await createTestVariant();
      const cart = await insertCart(user.id);
      const item = await insertCartItem(cart.id, variant.id, 2);

      await Promise.allSettled([
        decreaseCartProductQuantity({ cartItemId: item.id }),
        decreaseCartProductQuantity({ cartItemId: item.id }),
      ]);

      expect(await findCartItemsOfUser(user.id)).toHaveLength(0);
    }
  });

  it("diminuir três vezes em simultâneo uma linha com quantidade 5 deixa a quantidade 2", async () => {
    for (let round = 0; round < ROUNDS; round++) {
      const user = await signInAs();
      const { variant } = await createTestVariant();
      const cart = await insertCart(user.id);
      const item = await insertCartItem(cart.id, variant.id, 5);

      await Promise.allSettled([
        decreaseCartProductQuantity({ cartItemId: item.id }),
        decreaseCartProductQuantity({ cartItemId: item.id }),
        decreaseCartProductQuantity({ cartItemId: item.id }),
      ]);

      const items = await findCartItemsOfUser(user.id);
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(2);
    }
  });

  it("finalizar a encomenda duas vezes em simultâneo cria uma só encomenda pending", async () => {
    for (let round = 0; round < ROUNDS; round++) {
      const user = await signInAs();
      const address = await insertShippingAddress(user.id);
      const { variant } = await createTestVariant();
      const cart = await insertCart(user.id, address.id);
      await insertCartItem(cart.id, variant.id, 1);

      await Promise.allSettled([finishOrder(), finishOrder()]);

      const orders = await findOrdersOfUser(user.id);
      expect(orders.filter((order) => order.status === "pending")).toHaveLength(
        1,
      );
    }
  });
});
