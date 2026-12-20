import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { finishOrder } from "@/actions/finish-order";
import { db } from "@/db";
import { productVariantTable } from "@/db/schema";

import {
  createTestVariant,
  findCartItemsOfUser,
  findOrdersOfUser,
  insertCart,
  insertCartItem,
  insertShippingAddress,
} from "./helpers/db";
import { signInAs } from "./helpers/session";

const prepareCheckoutCart = async () => {
  const user = await signInAs();
  const address = await insertShippingAddress(user.id);
  const { variant: first } = await createTestVariant(2500);
  const { variant: second } = await createTestVariant(1000);
  const cart = await insertCart(user.id, address.id);
  await insertCartItem(cart.id, first.id, 2);
  await insertCartItem(cart.id, second.id, 1);
  return { user, address, cart, first, second };
};

describe("finalizar a encomenda", () => {
  it("recusa um utilizador sem sessão", async () => {
    await expect(finishOrder()).rejects.toThrow("Unauthorized");
  });

  it("recusa quando o utilizador não tem carrinho", async () => {
    await signInAs();

    await expect(finishOrder()).rejects.toThrow("Cart not found");
  });

  it("recusa quando o carrinho não tem morada", async () => {
    const user = await signInAs();
    const { variant } = await createTestVariant();
    const cart = await insertCart(user.id);
    await insertCartItem(cart.id, variant.id, 1);

    await expect(finishOrder()).rejects.toThrow("Shipping address not found");
    expect(await findOrdersOfUser(user.id)).toHaveLength(0);
  });

  it("cria uma encomenda pending com os dados copiados da morada", async () => {
    const { user, address } = await prepareCheckoutCart();

    const { orderId } = await finishOrder();

    const [order] = await findOrdersOfUser(user.id);
    expect(order.id).toBe(orderId);
    expect(order).toMatchObject({
      status: "pending",
      shippingAddressId: address.id,
      recipientName: address.recipientName,
      street: address.street,
      number: address.number,
      city: address.city,
      state: address.state,
      neighborhood: address.neighborhood,
      country: address.country,
      phone: address.phone,
      email: address.email,
    });
  });

  it("calcula o total no servidor a partir dos preços atuais das variantes", async () => {
    const { user, first } = await prepareCheckoutCart();
    await db
      .update(productVariantTable)
      .set({ priceInCents: 4000 })
      .where(eq(productVariantTable.id, first.id));

    await finishOrder();

    const [order] = await findOrdersOfUser(user.id);
    expect(order.totalPriceInCents).toBe(4000 * 2 + 1000 * 1);
  });

  it("cria um item de encomenda por linha do carrinho, com o preço do momento", async () => {
    const { user, first, second } = await prepareCheckoutCart();

    await finishOrder();

    const [order] = await findOrdersOfUser(user.id);
    expect(order.items).toHaveLength(2);
    expect(order.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          productVariantId: first.id,
          quantity: 2,
          priceInCents: 2500,
        }),
        expect.objectContaining({
          productVariantId: second.id,
          quantity: 1,
          priceInCents: 1000,
        }),
      ]),
    );
  });

  it("mantém o carrinho intacto até o pagamento ser confirmado", async () => {
    const { user } = await prepareCheckoutCart();

    await finishOrder();

    expect(await findCartItemsOfUser(user.id)).toHaveLength(2);
  });
});
