import { NextResponse } from "next/server";
import { updateOrderPayment } from "@/lib/orders";

type MpesaCallback = {
  Body?: {
    stkCallback?: {
      ResultCode?: number;
      CallbackMetadata?: {
        Item?: Array<{
          Name: string;
          Value?: string | number;
        }>;
      };
      AccountReference?: string;
    };
  };
};

export async function POST(request: Request) {
  const payload = (await request.json()) as MpesaCallback;
  const callback = payload.Body?.stkCallback;
  const metadata = callback?.CallbackMetadata?.Item ?? [];
  const orderId =
    String(metadata.find((item) => item.Name === "AccountReference")?.Value ?? "") ||
    String(callback?.AccountReference ?? "");
  const receiptNumber = String(
    metadata.find((item) => item.Name === "MpesaReceiptNumber")?.Value ?? ""
  );

  if (!orderId) {
    return NextResponse.json({ ok: false, message: "Missing order reference." }, { status: 400 });
  }

  updateOrderPayment({
    id: orderId,
    status: callback?.ResultCode === 0 ? "PAID" : "FAILED",
    mpesaReceiptNumber: receiptNumber || null
  });

  return NextResponse.json({ ok: true });
}
