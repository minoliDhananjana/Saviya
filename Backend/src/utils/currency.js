// Neither PayPal nor Stripe (on a non-Sri-Lanka account) settle in LKR, so
// gateway-routed donations are charged in USD using this fixed approximate
// rate. A real deployment should pull a live FX rate instead of hardcoding one.
const LKR_PER_USD = 300;

export const lkrToUsd = (lkrAmount) => Math.max(1, Number((lkrAmount / LKR_PER_USD).toFixed(2)));
