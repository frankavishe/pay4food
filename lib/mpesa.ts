type StkPushInput = {
  phone: string;
  amount: number;
  orderId: string;
};

function getMpesaBaseUrl() {
  return process.env.MPESA_ENV === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";
}

function createTimestamp() {
  const now = new Date();
  const pad = (value: number) => value.toString().padStart(2, "0");

  return [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
    pad(now.getHours()),
    pad(now.getMinutes()),
    pad(now.getSeconds())
  ].join("");
}

export async function initiateStkPush(input: StkPushInput) {
  if (process.env.MPESA_SIMULATE !== "false") {
    return {
      checkoutRequestId: `SIM-${input.orderId}`,
      customerMessage: "Demo STK Push accepted. Add real M-Pesa credentials to send a live prompt."
    };
  }

  const consumerKey = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  const callbackUrl = process.env.MPESA_CALLBACK_URL;

  if (!consumerKey || !consumerSecret || !shortcode || !passkey || !callbackUrl) {
    throw new Error("Missing M-Pesa environment variables.");
  }

  const baseUrl = getMpesaBaseUrl();
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");
  const tokenResponse = await fetch(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: {
      Authorization: `Basic ${auth}`
    },
    cache: "no-store"
  });

  if (!tokenResponse.ok) {
    throw new Error("Could not acquire M-Pesa OAuth token.");
  }

  const tokenPayload = (await tokenResponse.json()) as { access_token: string };
  const timestamp = createTimestamp();
  const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");

  const stkResponse = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tokenPayload.access_token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: input.amount,
      PartyA: input.phone,
      PartyB: shortcode,
      PhoneNumber: input.phone,
      CallBackURL: callbackUrl,
      AccountReference: input.orderId,
      TransactionDesc: `CravingBuilder order ${input.orderId}`
    })
  });

  if (!stkResponse.ok) {
    throw new Error("M-Pesa STK Push request failed.");
  }

  const payload = (await stkResponse.json()) as {
    CheckoutRequestID: string;
    CustomerMessage?: string;
  };

  return {
    checkoutRequestId: payload.CheckoutRequestID,
    customerMessage: payload.CustomerMessage ?? "STK Push sent."
  };
}
