import api from "./api.js";

export const fetchOrgShortages = () =>
  api.get("/shortages/org/mine").then((r) => r.data.shortages);

export const fetchAllShortages = () =>
  api.get("/shortages").then((r) => r.data.shortages);

export const createShortage = (data) =>
  api.post("/shortages", data).then((r) => r.data.shortage);

export const updateShortage = (id, data) =>
  api.patch(`/shortages/${id}`, data).then((r) => r.data.shortage);

export const deleteShortage = (id) =>
  api.delete(`/shortages/${id}`);
