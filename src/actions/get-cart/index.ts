"use server";

import { sql } from "drizzle-orm";
import { headers } from "next/headers";

import { db } from "@/db";
import { cartTable } from "@/db/schema";
import { calculateCartTotalInCents } from "@/helpers/cart";
import { auth } from "@/lib/auth";


const getCart =  async () => {
    const session = await auth.api.getSession({
        headers: await headers(),
    });
    if(!session?.user){
        throw new Error("unauthorized");
    }
    const cart = await db.query.cartTable.findFirst({
        where: (cart, { eq }) => eq(cart.userId, session.user.id),
        with: {
            items: {
                with: {
                    productVariant: {
                        with: {
                            product: {
                                columns: { name: true },
                                with: {
                                    category: { columns: { name: true } },
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if(!cart){
        const [newCart] = await db
            .insert(cartTable)
            .values({ userId: session.user.id })
            .onConflictDoUpdate({
                target: cartTable.userId,
                set: { userId: sql`excluded.user_id` },
            })
            .returning();
        return {
            ...newCart,
            items: [],
            totalPriceInCents: 0
        }
    }
    return {
        ...cart,
        totalPriceInCents: calculateCartTotalInCents(cart.items)
    }
};

export default getCart;