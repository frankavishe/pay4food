"use server";

import { redirect } from "next/navigation";
import { initiateStkPush } from "@/lib/mpesa";
import { createOrder, updateOrderPayment } from "@/lib/orders";
import { calculateVerifiedTotal, normalizeIngredientIds } from "@/lib/pricing";

const phonePattern = /^(2547\d{8}|255\d{9})$/;

export type CheckoutState = {
  ok: boolean;
  message: string;
};

export async function checkoutOrder(
  _previousState: CheckoutState,
  formData: FormData
): Promise<CheckoutState> {
  const phone = String(formData.get("phone") ?? "").trim();
  const rawIngredientIds = String(formData.get("ingredientIds") ?? "");
  const ingredientIds = normalizeIngredientIds(rawIngredientIds.split(",").filter(Boolean));

  if (!phonePattern.test(phone)) {
    return {
      ok: false,
      message: "Enter a valid M-Pesa number such as 2547XXXXXXXX or 255XXXXXXXX."
    };
  }

  let totalCost: number;

  try {
    totalCost = calculateVerifiedTotal(ingredientIds);
  } catch {
    return {
      ok: false,
      message: "Your order contains an item that is no longer available."
    };
  }

  const order = createOrder({
    customerPhone: phone,
    ingredientIds,
    totalCost
  });

  try {
    await initiateStkPush({
      phone,
      amount: totalCost,
      orderId: order.id
    });

    if (process.env.MPESA_SIMULATE !== "false") {
      updateOrderPayment({
        id: order.id,
        status: "PREPARING",
        mpesaReceiptNumber: `SIM-${order.id}`
      });
    }
  } catch (error) {
    updateOrderPayment({
      id: order.id,
      status: "FAILED"
    });

    return {
      ok: false,
      message: error instanceof Error ? error.message : "Payment could not be started."
    };
  }

  redirect(`/orders/${order.id}`);
}
