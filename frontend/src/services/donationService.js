import api from "./api.js";

export const fetchPaymentConfig = () =>
  api.get("/donations/config").then((r) => r.data);

export const createDonation = (data) =>
  api.post("/donations", data).then((r) => r.data.donation);

export const fetchMyDonations = () =>
  api.get("/donations/mine").then((r) => r.data.donations);

export const fetchCampaignDonations = (campaignId) =>
  api.get(`/donations/campaign/${campaignId}`).then((r) => r.data.donations);

export const fetchIncomingDonations = () =>
  api.get("/donations/org/incoming").then((r) => r.data.donations);

export const fetchAllDonations = () =>
  api.get("/donations/admin/all").then((r) => r.data.donations);

export const confirmDonation = (id) =>
  api.patch(`/donations/${id}/confirm`).then((r) => r.data.donation);

export const createPaypalOrder = (data) =>
  api.post("/donations/paypal/create-order", data).then((r) => r.data.orderId);

export const capturePaypalOrder = (orderId) =>
  api.post("/donations/paypal/capture-order", { orderId }).then((r) => r.data.donation);

export const createStripeIntent = (data) =>
  api.post("/donations/stripe/create-intent", data).then((r) => r.data.clientSecret);

export const confirmStripeIntent = (paymentIntentId) =>
  api.post("/donations/stripe/confirm-intent", { paymentIntentId }).then((r) => r.data.donation);
