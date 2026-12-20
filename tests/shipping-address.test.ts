import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { createShippingAddress } from "@/actions/create-shipping-address";
import getUserAddresses from "@/actions/get-user-addresses";
import { updateCartShippingAddress } from "@/actions/update-cart-shipping-address";
import { db } from "@/db";
import { shippingAddressTable } from "@/db/schema";

import {
  findCartsOfUser,
  insertCart,
  insertShippingAddress,
  validAddressInput,
} from "./helpers/db";
import { createTestUser, signInAs } from "./helpers/session";

describe("moradas", () => {
  it("recusa criar uma morada sem sessão", async () => {
    await expect(createShippingAddress(validAddressInput())).rejects.toThrow(
      "Unauthorized",
    );
  });

  it("recusa uma morada com o telemóvel em formato inválido", async () => {
    const user = await signInAs();

    await expect(
      createShippingAddress({ ...validAddressInput(), phone: "12345" }),
    ).rejects.toThrow();
    const addresses = await db
      .select()
      .from(shippingAddressTable)
      .where(eq(shippingAddressTable.userId, user.id));
    expect(addresses).toHaveLength(0);
  });

  it("cria a morada associada ao utilizador, com o país Angola", async () => {
    const user = await signInAs();

    const address = await createShippingAddress(validAddressInput());

    expect(address).toMatchObject({
      userId: user.id,
      recipientName: "Cliente Teste",
      street: "Rua Direita",
      country: "Angola",
      phone: "923 456 789",
    });
  });

  it("lista apenas as moradas do próprio utilizador", async () => {
    const otherCustomer = await createTestUser();
    await insertShippingAddress(otherCustomer.id);
    const user = await signInAs();
    const own = await insertShippingAddress(user.id);

    const addresses = await getUserAddresses();

    expect(addresses.map((address) => address.id)).toEqual([own.id]);
  });

  it("associa ao carrinho uma morada do próprio utilizador", async () => {
    const user = await signInAs();
    const address = await insertShippingAddress(user.id);
    await insertCart(user.id);

    await updateCartShippingAddress({ shippingAddressId: address.id });

    const [cart] = await findCartsOfUser(user.id);
    expect(cart.shippingAddressId).toBe(address.id);
  });

  it("recusa associar ao carrinho uma morada de outro cliente", async () => {
    const otherCustomer = await createTestUser();
    const foreignAddress = await insertShippingAddress(otherCustomer.id);
    const user = await signInAs();
    await insertCart(user.id);

    await expect(
      updateCartShippingAddress({ shippingAddressId: foreignAddress.id }),
    ).rejects.toThrow("Shipping address not found or unauthorized");
    const [cart] = await findCartsOfUser(user.id);
    expect(cart.shippingAddressId).toBeNull();
  });

  it("recusa associar uma morada quando o utilizador não tem carrinho", async () => {
    const user = await signInAs();
    const address = await insertShippingAddress(user.id);

    await expect(
      updateCartShippingAddress({ shippingAddressId: address.id }),
    ).rejects.toThrow("Cart not found");
  });
});
