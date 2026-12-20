import { randomUUID } from "node:crypto";

import { eq, inArray, like } from "drizzle-orm";

import { db } from "@/db";
import {
  cartItemTable,
  cartTable,
  categoryTable,
  orderTable,
  productTable,
  productVariantTable,
  shippingAddressTable,
  userTable,
} from "@/db/schema";

import { TEST_EMAIL_DOMAIN } from "./session";

const TEST_SLUG_PREFIX = "test-";

export const cleanupTestData = async () => {
  const testUsers = db
    .select({ id: userTable.id })
    .from(userTable)
    .where(like(userTable.email, `%@${TEST_EMAIL_DOMAIN}`));
  await db.delete(orderTable).where(inArray(orderTable.userId, testUsers));
  await db
    .delete(userTable)
    .where(like(userTable.email, `%@${TEST_EMAIL_DOMAIN}`));
  await db
    .delete(productTable)
    .where(like(productTable.slug, `${TEST_SLUG_PREFIX}%`));
  await db
    .delete(categoryTable)
    .where(like(categoryTable.slug, `${TEST_SLUG_PREFIX}%`));
};

export const createTestVariant = async (priceInCents = 10000) => {
  const suffix = randomUUID();
  const [category] = await db
    .insert(categoryTable)
    .values({ name: "Categoria Teste", slug: `${TEST_SLUG_PREFIX}${suffix}` })
    .returning();
  const [product] = await db
    .insert(productTable)
    .values({
      categoryId: category.id,
      name: "Ténis Teste",
      slug: `${TEST_SLUG_PREFIX}${suffix}`,
      description: "Produto criado pelos testes",
    })
    .returning();
  const [variant] = await db
    .insert(productVariantTable)
    .values({
      productId: product.id,
      name: "Preto",
      slug: `${TEST_SLUG_PREFIX}${suffix}`,
      color: "Preto",
      priceInCents,
      imageUrl: "https://example.com/tenis.png",
    })
    .returning();
  return { category, product, variant };
};

export const validAddressInput = (email = "cliente@example.com") => ({
  email,
  fullName: "Cliente Teste",
  phone: "923 456 789",
  zipCode: "",
  address: "Rua Direita",
  number: "10",
  complement: "",
  neighborhood: "Maianga",
  city: "Luanda",
  state: "Luanda",
});

export const insertShippingAddress = async (userId: string) => {
  const [address] = await db
    .insert(shippingAddressTable)
    .values({
      userId,
      recipientName: "Cliente Teste",
      street: "Rua Direita",
      number: "10",
      city: "Luanda",
      state: "Luanda",
      neighborhood: "Maianga",
      country: "Angola",
      phone: "923 456 789",
      email: "cliente@example.com",
    })
    .returning();
  return address;
};

export const insertCart = async (
  userId: string,
  shippingAddressId?: string,
) => {
  const [cart] = await db
    .insert(cartTable)
    .values({ userId, shippingAddressId })
    .returning();
  return cart;
};

export const insertCartItem = async (
  cartId: string,
  productVariantId: string,
  quantity = 1,
) => {
  const [item] = await db
    .insert(cartItemTable)
    .values({ cartId, productVariantId, quantity })
    .returning();
  return item;
};

export const findCartsOfUser = (userId: string) =>
  db.query.cartTable.findMany({
    where: eq(cartTable.userId, userId),
    with: { items: true },
  });

export const findCartItemsOfUser = async (userId: string) => {
  const carts = await findCartsOfUser(userId);
  return carts.flatMap((cart) => cart.items);
};

export const findOrdersOfUser = (userId: string) =>
  db.query.orderTable.findMany({
    where: eq(orderTable.userId, userId),
    with: { items: true },
  });

export const insertOrder = async (userId: string) => {
  const address = await insertShippingAddress(userId);
  const [order] = await db
    .insert(orderTable)
    .values({
      userId,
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
      totalPriceInCents: 6000,
    })
    .returning();
  return order;
};
