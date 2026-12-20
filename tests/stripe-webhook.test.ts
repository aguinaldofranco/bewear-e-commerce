import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import Stripe from "stripe";
import { describe, expect, it } from "vitest";

import { POST } from "@/app/api/stripe/webhook/route";
import { db } from "@/db";
import { orderTable } from "@/db/schema";

import {
  createTestVariant,
  findCartItemsOfUser,
  findCartsOfUser,
  insertCart,
  insertCartItem,
  insertOrder,
} from "./helpers/db";
import { createTestUser } from "./helpers/session";

const WEBHOOK_URL = "http://localhost:3000/api/stripe/webhook";

const buildEvent = (type: string, orderId: string) => ({
  id: `evt_${randomUUID().replaceAll("-", "")}`,
  object: "event",
  type,
  data: {
    object: {
      id: `cs_test_${randomUUID().replaceAll("-", "")}`,
      object: "checkout.session",
      metadata: { orderId },
    },
  },
});

const signedRequest = (
  event: object,
  secret = process.env.STRIPE_WEBHOOK_SECRET!,
) => {
  const payload = JSON.stringify(event);
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret,
  });
  return new Request(WEBHOOK_URL, {
    method: "POST",
    headers: { "stripe-signature": signature },
    body: payload,
  });
};

const isAccepted = (request: Request) =>
  POST(request).then(
    (response) => response.ok,
    () => false,
  );

const findOrder = (orderId: string) =>
  db.query.orderTable.findFirst({ where: eq(orderTable.id, orderId) });

const customerWithPendingOrderAndCart = async () => {
  const customer = await createTestUser();
  const order = await insertOrder(customer.id);
  const { variant } = await createTestVariant();
  const cart = await insertCart(customer.id);
  await insertCartItem(cart.id, variant.id, 2);
  return { customer, order, variant };
};

describe("webhook do Stripe", () => {
  it("recusa um pedido sem cabeçalho stripe-signature", async () => {
    const { order } = await customerWithPendingOrderAndCart();
    const event = buildEvent("checkout.session.completed", order.id);

    const accepted = await isAccepted(
      new Request(WEBHOOK_URL, { method: "POST", body: JSON.stringify(event) }),
    );

    expect(accepted).toBe(false);
    expect((await findOrder(order.id))?.status).toBe("pending");
  });

  it("recusa um pedido com assinatura inválida", async () => {
    const { customer, order } = await customerWithPendingOrderAndCart();
    const event = buildEvent("checkout.session.completed", order.id);

    const accepted = await isAccepted(signedRequest(event, "whsec_errado"));

    expect(accepted).toBe(false);
    expect((await findOrder(order.id))?.status).toBe("pending");
    expect(await findCartItemsOfUser(customer.id)).toHaveLength(1);
  });

  it("com checkout.session.completed marca a encomenda como paga", async () => {
    const { order } = await customerWithPendingOrderAndCart();

    const response = await POST(
      signedRequest(buildEvent("checkout.session.completed", order.id)),
    );

    expect(response.status).toBe(200);
    expect((await findOrder(order.id))?.status).toBe("paid");
  });

  it("com checkout.session.completed apaga o carrinho do dono da encomenda", async () => {
    const { customer, order } = await customerWithPendingOrderAndCart();

    await POST(
      signedRequest(buildEvent("checkout.session.completed", order.id)),
    );

    expect(await findCartsOfUser(customer.id)).toHaveLength(0);
  });

  it("não mexe no carrinho de outros clientes", async () => {
    const { order } = await customerWithPendingOrderAndCart();
    const otherCustomer = await createTestUser();
    const { variant } = await createTestVariant();
    const otherCart = await insertCart(otherCustomer.id);
    await insertCartItem(otherCart.id, variant.id, 1);

    await POST(
      signedRequest(buildEvent("checkout.session.completed", order.id)),
    );

    expect(await findCartItemsOfUser(otherCustomer.id)).toHaveLength(1);
  });

  it("ignora tipos de evento que não sejam checkout.session.completed e responde 200", async () => {
    const { customer, order } = await customerWithPendingOrderAndCart();

    const response = await POST(
      signedRequest(buildEvent("checkout.session.expired", order.id)),
    );

    expect(response.status).toBe(200);
    expect((await findOrder(order.id))?.status).toBe("pending");
    expect(await findCartItemsOfUser(customer.id)).toHaveLength(1);
  });

  it("o mesmo evento de webhook recebido duas vezes marca a encomenda como paga uma única vez", async () => {
    const { order } = await customerWithPendingOrderAndCart();
    const event = buildEvent("checkout.session.completed", order.id);

    await POST(signedRequest(event));
    await db
      .update(orderTable)
      .set({ status: "canceled" })
      .where(eq(orderTable.id, order.id));
    const replay = await POST(signedRequest(event));

    expect(replay.status).toBe(200);
    expect((await findOrder(order.id))?.status).toBe("canceled");
  });

  it("um webhook repetido não apaga um carrinho novo do cliente", async () => {
    const { customer, order } = await customerWithPendingOrderAndCart();
    const event = buildEvent("checkout.session.completed", order.id);

    await POST(signedRequest(event));
    const { variant } = await createTestVariant();
    const newCart = await insertCart(customer.id);
    await insertCartItem(newCart.id, variant.id, 1);
    const replay = await POST(signedRequest(event));

    expect(replay.status).toBe(200);
    const carts = await findCartsOfUser(customer.id);
    expect(carts.map((cart) => cart.id)).toEqual([newCart.id]);
    expect(carts[0].items).toHaveLength(1);
  });
});
