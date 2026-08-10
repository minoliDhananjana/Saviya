// PayPal Orders v2 integration (sandbox). Uses plain REST calls rather than
// the SDK — it's just three HTTP calls and keeps the dependency footprint
// small. Docs: https://developer.paypal.com/docs/api/orders/v2/

const PAYPAL_API_BASE = "https://api-m.sandbox.paypal.com";

async function getAccessToken() {
  const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error("Failed to authenticate with PayPal");
  const data = await res.json();
  return data.access_token;
}

export async function createPaypalOrder(amountUsd, customId) {
  const accessToken = await getAccessToken();
  const res = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [{
        custom_id: customId,
        amount: { currency_code: "USD", value: amountUsd.toFixed(2) },
      }],
    }),
  });
  if (!res.ok) throw new Error("Failed to create PayPal order");
  return res.json(); // { id, status, links, ... }
}

export async function capturePaypalOrder(orderId) {
  const accessToken = await getAccessToken();
  const res = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${orderId}/capture`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || "Failed to capture PayPal order");
  return data; // { id, status: "COMPLETED" | ..., ... }
}
