import api from "./api.js";

export const fetchCampaigns = (type) =>
  api.get("/campaigns", { params: type && type !== "all" ? { type } : {} }).then((r) => r.data.campaigns);

export const fetchCampaign = (id) =>
  api.get(`/campaigns/${id}`).then((r) => r.data.campaign);

export const fetchOrgCampaigns = () =>
  api.get("/campaigns/org/mine").then((r) => r.data.campaigns);

export const fetchPendingCampaigns = () =>
  api.get("/campaigns/admin/pending").then((r) => r.data.campaigns);

export const createCampaign = (data) =>
  api.post("/campaigns", data).then((r) => r.data.campaign);

export const updateCampaignStatus = (id, status) =>
  api.patch(`/campaigns/${id}/status`, { status }).then((r) => r.data.campaign);

export const closeCampaign = (id) =>
  api.patch(`/campaigns/${id}/close`).then((r) => r.data.campaign);

export const updateCampaign = (id, data) =>
  api.patch(`/campaigns/${id}`, data).then((r) => r.data);

export const logFundUsage = (id, data) =>
  api.post(`/campaigns/${id}/fund-usage`, data).then((r) => r.data.fundUsage);
