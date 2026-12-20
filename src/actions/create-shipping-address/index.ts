"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { shippingAddressTable } from "@/db/schema";
import { auth } from "@/lib/auth";

import {
  CreateShippingAddressSchema,
  createShippingAddressSchema,
} from "./schema";

export const createShippingAddress = async (
  data: CreateShippingAddressSchema,
) => {
  const input = createShippingAddressSchema.parse(data);

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const [shippingAddress] = await db
    .insert(shippingAddressTable)
    .values({
      userId: session.user.id,
      recipientName: input.fullName,
      street: input.address,
      number: input.number,
      complement: input.complement || null,
      city: input.city,
      state: input.state,
      neighborhood: input.neighborhood,
      zipCode: input.zipCode,
      country: "Angola",
      phone: input.phone,
      email: input.email,
    })
    .returning();

  revalidatePath("/cart/identification");

  return shippingAddress;
};