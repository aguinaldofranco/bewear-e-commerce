import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { decreaseCartProductQuantity } from "@/actions/decrease-cart-product-quantity";
import getCart from "@/actions/get-cart";
import { removeProductFromCart } from "@/actions/remove-cart-product";

import {
  createTestVariant,
  findCartItemsOfUser,
  findCartsOfUser,
  insertCart,
  insertCartItem,
} from "./helpers/db";
import { createTestUser, signInAs } from "./helpers/session";

const cartItemOfAnotherCustomer = async () => {
  const otherCustomer = await createTestUser();
  const { variant } = await createTestVariant();
  const cart = await insertCart(otherCustomer.id);
  const item = await insertCartItem(cart.id, variant.id, 2);
  return { otherCustomer, item };
};

describe("ler o carrinho", () => {
  it("recusa um utilizador sem sessão", async () => {
    await expect(getCart()).rejects.toThrow("unauthorized");
  });

  it("cria um carrinho vazio com total 0 se o utilizador não tiver carrinho", async () => {
    const user = await signInAs();

    const cart = await getCart();

    expect(cart.items).toEqual([]);
    expect(cart.totalPriceInCents).toBe(0);
    expect(await findCartsOfUser(user.id)).toHaveLength(1);
  });

  it("devolve os itens e o total calculado pelo preço da variante vezes a quantidade", async () => {
    const user = await signInAs();
    const { variant: first } = await createTestVariant(2500);
    const { variant: second } = await createTestVariant(1000);
    const cart = await insertCart(user.id);
    await insertCartItem(cart.id, first.id, 2);
    await insertCartItem(cart.id, second.id, 3);

    const result = await getCart();

    expect(result.items).toHaveLength(2);
    expect(result.totalPriceInCents).toBe(2500 * 2 + 1000 * 3);
  });
});

describe("diminuir a quantidade", () => {
  it("recusa um utilizador sem sessão", async () => {
    await expect(
      decreaseCartProductQuantity({ cartItemId: randomUUID() }),
    ).rejects.toThrow("Unauthorized");
  });

  it("recusa um item que não existe", async () => {
    await signInAs();

    await expect(
      decreaseCartProductQuantity({ cartItemId: randomUUID() }),
    ).rejects.toThrow("Cart item not found");
  });

  it("recusa um item do carrinho de outro cliente", async () => {
    const { otherCustomer, item } = await cartItemOfAnotherCustomer();
    await signInAs();

    await expect(
      decreaseCartProductQuantity({ cartItemId: item.id }),
    ).rejects.toThrow("Unauthorized");
    const items = await findCartItemsOfUser(otherCustomer.id);
    expect(items[0].quantity).toBe(2);
  });

  it("diminui a quantidade em 1 quando é maior que 1", async () => {
    const user = await signInAs();
    const { variant } = await createTestVariant();
    const cart = await insertCart(user.id);
    const item = await insertCartItem(cart.id, variant.id, 3);

    await decreaseCartProductQuantity({ cartItemId: item.id });

    const items = await findCartItemsOfUser(user.id);
    expect(items[0].quantity).toBe(2);
  });

  it("remove a linha quando a quantidade é 1", async () => {
    const user = await signInAs();
    const { variant } = await createTestVariant();
    const cart = await insertCart(user.id);
    const item = await insertCartItem(cart.id, variant.id, 1);

    await decreaseCartProductQuantity({ cartItemId: item.id });

    expect(await findCartItemsOfUser(user.id)).toHaveLength(0);
  });
});

describe("remover do carrinho", () => {
  it("recusa um utilizador sem sessão", async () => {
    await expect(
      removeProductFromCart({ cartItemId: randomUUID() }),
    ).rejects.toThrow("Unauthorized");
  });

  it("recusa um item que não existe", async () => {
    await signInAs();

    await expect(
      removeProductFromCart({ cartItemId: randomUUID() }),
    ).rejects.toThrow("Cart item not found");
  });

  it("recusa um item do carrinho de outro cliente", async () => {
    const { otherCustomer, item } = await cartItemOfAnotherCustomer();
    await signInAs();

    await expect(
      removeProductFromCart({ cartItemId: item.id }),
    ).rejects.toThrow("Unauthorized");
    expect(await findCartItemsOfUser(otherCustomer.id)).toHaveLength(1);
  });

  it("remove a linha do carrinho", async () => {
    const user = await signInAs();
    const { variant } = await createTestVariant();
    const cart = await insertCart(user.id);
    const item = await insertCartItem(cart.id, variant.id, 2);

    await removeProductFromCart({ cartItemId: item.id });

    expect(await findCartItemsOfUser(user.id)).toHaveLength(0);
  });
});
