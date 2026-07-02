import api from "./api.js";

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
