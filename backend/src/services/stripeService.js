import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function createStripePaymentIntent(amountUsd, metadata = {}) {
  // Stripe amounts are in the smallest currency unit — cents for USD.
  // Restricted to card (rather than automatic_payment_methods) since the
  // frontend uses CardElement + confirmCardPayment, a card-only flow that
  // can't handle redirect-based methods (which would need a return_url).
  return stripe.paymentIntents.create({
    amount: Math.round(amountUsd * 100),
    currency: "usd",
    payment_method_types: ["card"],
    metadata,
  });
}

// Re-fetches the PaymentIntent from Stripe directly — never trust the
// frontend's report that a card payment "succeeded".
export async function retrieveStripePaymentIntent(id) {
  return stripe.paymentIntents.retrieve(id);
}
