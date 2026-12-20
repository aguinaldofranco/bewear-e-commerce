import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import createCheckoutSession from "@/actions/create-checkout-session";
import { db } from "@/db";
import { orderItemTable, orderTable } from "@/db/schema";

import { createTestVariant, insertOrder } from "./helpers/db";
import { createTestUser, signInAs } from "./helpers/session";

const stripeMock = vi.hoisted(() => ({
  createSession: vi.fn(),
}));

vi.mock("stripe", () => ({
  default: class {
    checkout = { sessions: { create: stripeMock.createSession } };
  },
}));

const insertOrderWithItems = async (userId: string) => {
  const order = await insertOrder(userId);
  const { variant: first } = await createTestVariant(2500);
  const { variant: second } = await createTestVariant(1000);
  await db.insert(orderItemTable).values([
    {
      orderId: order.id,
      productVariantId: first.id,
      quantity: 2,
      priceInCents: 2500,
    },
    {
      orderId: order.id,
      productVariantId: second.id,
      quantity: 1,
      priceInCents: 1000,
    },
  ]);
  return { order, first, second };
};

describe("criar a sessão de checkout", () => {
  beforeEach(() => {
    stripeMock.createSession.mockReset();
    stripeMock.createSession.mockResolvedValue({ id: "cs_test_bewear" });
  });

  it("recusa um utilizador sem sessão", async () => {
    await expect(
      createCheckoutSession({ orderId: randomUUID() }),
    ).rejects.toThrow("Unauthorized");
    expect(stripeMock.createSession).not.toHaveBeenCalled();
  });

  it("recusa um orderId que não é um uuid", async () => {
    await signInAs();

    await expect(
      createCheckoutSession({ orderId: "nao-e-um-uuid" }),
    ).rejects.toThrow();
    expect(stripeMock.createSession).not.toHaveBeenCalled();
  });

  it("recusa uma encomenda que não existe", async () => {
    await signInAs();

    await expect(
      createCheckoutSession({ orderId: randomUUID() }),
    ).rejects.toThrow("Order not found");
  });

  it("recusa uma encomenda de outro cliente", async () => {
    const otherCustomer = await createTestUser();
    const { order } = await insertOrderWithItems(otherCustomer.id);
    await signInAs();

    await expect(createCheckoutSession({ orderId: order.id })).rejects.toThrow(
      "Unauthorized",
    );
    expect(stripeMock.createSession).not.toHaveBeenCalled();
  });

  it("recusa uma encomenda sem itens", async () => {
    const user = await signInAs();
    const order = await insertOrder(user.id);

    await expect(createCheckoutSession({ orderId: order.id })).rejects.toThrow(
      "Order has no items",
    );
    expect(stripeMock.createSession).not.toHaveBeenCalled();
  });

  it("cria a sessão no Stripe com o orderId nos metadados e uma linha por item", async () => {
    const user = await signInAs();
    const { order, first } = await insertOrderWithItems(user.id);

    await createCheckoutSession({ orderId: order.id });

    expect(stripeMock.createSession).toHaveBeenCalledTimes(1);
    const [params] = stripeMock.createSession.mock.calls[0];
    expect(params.mode).toBe("payment");
    expect(params.metadata).toEqual({ orderId: order.id });
    expect(params.line_items).toHaveLength(2);
    expect(params.line_items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          quantity: 2,
          price_data: expect.objectContaining({
            unit_amount: 2500,
            product_data: expect.objectContaining({
              images: [first.imageUrl],
            }),
          }),
        }),
        expect.objectContaining({
          quantity: 1,
          price_data: expect.objectContaining({ unit_amount: 1000 }),
        }),
      ]),
    );
  });

  it("devolve o id da sessão do Stripe", async () => {
    const user = await signInAs();
    const { order } = await insertOrderWithItems(user.id);

    const result = await createCheckoutSession({ orderId: order.id });

    expect(result).toEqual({ id: "cs_test_bewear" });
  });

  it("recusa uma encomenda que já não está pending", async () => {
    const user = await signInAs();
    const { order } = await insertOrderWithItems(user.id);
    await db
      .update(orderTable)
      .set({ status: "paid" })
      .where(eq(orderTable.id, order.id));

    await expect(createCheckoutSession({ orderId: order.id })).rejects.toThrow(
      "Order is not pending",
    );
    expect(stripeMock.createSession).not.toHaveBeenCalled();
  });

  it("envia ao Stripe a chave de idempotência checkout-<orderId>", async () => {
    const user = await signInAs();
    const { order } = await insertOrderWithItems(user.id);

    await createCheckoutSession({ orderId: order.id });

    const [, options] = stripeMock.createSession.mock.calls[0];
    expect(options).toEqual({ idempotencyKey: `checkout-${order.id}` });
  });
});
