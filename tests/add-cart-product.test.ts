import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { addProductToCart } from "@/actions/add-cart-product";

import {
  createTestVariant,
  findCartItemsOfUser,
  findCartsOfUser,
} from "./helpers/db";
import { actAs, createTestUser, signInAs } from "./helpers/session";

describe("adicionar ao carrinho", () => {
  it("recusa um utilizador sem sessão", async () => {
    const { variant } = await createTestVariant();

    await expect(
      addProductToCart({ productVariantId: variant.id, quantity: 1 }),
    ).rejects.toThrow("Unauthorized");
  });

  it("recusa uma variante de produto que não existe", async () => {
    await signInAs();

    await expect(
      addProductToCart({ productVariantId: randomUUID(), quantity: 1 }),
    ).rejects.toThrow("Product variant not found");
  });

  it("recusa uma quantidade menor que 1", async () => {
    const user = await signInAs();
    const { variant } = await createTestVariant();

    await expect(
      addProductToCart({ productVariantId: variant.id, quantity: 0 }),
    ).rejects.toThrow();
    expect(await findCartsOfUser(user.id)).toHaveLength(0);
  });

  it("cria o carrinho do utilizador se ainda não existir", async () => {
    const user = await signInAs();
    const { variant } = await createTestVariant();

    await addProductToCart({ productVariantId: variant.id, quantity: 1 });

    expect(await findCartsOfUser(user.id)).toHaveLength(1);
  });

  it("adiciona uma linha nova com a quantidade pedida", async () => {
    const user = await signInAs();
    const { variant } = await createTestVariant();

    await addProductToCart({ productVariantId: variant.id, quantity: 3 });

    const items = await findCartItemsOfUser(user.id);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      productVariantId: variant.id,
      quantity: 3,
    });
  });

  it("soma a quantidade quando a variante já está no carrinho", async () => {
    const user = await signInAs();
    const { variant } = await createTestVariant();

    await addProductToCart({ productVariantId: variant.id, quantity: 1 });
    await addProductToCart({ productVariantId: variant.id, quantity: 2 });

    const items = await findCartItemsOfUser(user.id);
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(3);
  });

  it("adicionar o mesmo produto duas vezes em simultâneo soma a quantidade numa só linha", async () => {
    for (let round = 0; round < 5; round++) {
      const user = await signInAs();
      const { variant } = await createTestVariant();

      await Promise.all([
        addProductToCart({ productVariantId: variant.id, quantity: 1 }),
        addProductToCart({ productVariantId: variant.id, quantity: 1 }),
      ]);

      expect(await findCartsOfUser(user.id)).toHaveLength(1);
      const items = await findCartItemsOfUser(user.id);
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(2);
    }
  });

  it("adicionar um produto não altera o carrinho de outro cliente", async () => {
    const { variant } = await createTestVariant();
    const otherCustomer = await createTestUser();
    const customer = await createTestUser();

    actAs(otherCustomer);
    await addProductToCart({ productVariantId: variant.id, quantity: 1 });

    actAs(customer);
    await addProductToCart({ productVariantId: variant.id, quantity: 1 });

    const otherItems = await findCartItemsOfUser(otherCustomer.id);
    expect(otherItems).toHaveLength(1);
    expect(otherItems[0].quantity).toBe(1);
    const customerItems = await findCartItemsOfUser(customer.id);
    expect(customerItems).toHaveLength(1);
    expect(customerItems[0].quantity).toBe(1);
  });
});
