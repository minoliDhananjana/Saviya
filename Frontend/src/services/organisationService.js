import api from "./api.js";

export const fetchNearbyOrganisations = (lat, lng, radius) =>
  api.get("/organisations/nearby", { params: { lat, lng, radius } }).then((r) => r.data.organisations);

export const updateBankDetails = (data) =>
  api.patch("/organisations/bank-details", data).then((r) => r.data.bankDetails);

export const updateOrgLocation = (lat, lng) =>
  api.patch("/organisations/location", { lat, lng }).then((r) => r.data.location);
