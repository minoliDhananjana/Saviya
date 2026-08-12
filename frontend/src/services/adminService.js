import api from "./api.js";

export const fetchDashboardStats = () =>
  api.get("/admin/dashboard").then((r) => r.data.stats);

export const fetchPendingRegistrations = () =>
  api.get("/admin/registrations/pending").then((r) => r.data.registrations);

export const approveRegistration = (id, action) =>
  api.patch(`/admin/registrations/${id}/approve`, { action }).then((r) => r.data);

export const fetchPendingOrgs = () =>
  api.get("/admin/orgs/pending").then((r) => r.data.orgs);

export const verifyOrg = (id, action) =>
  api.patch(`/admin/orgs/${id}/verify`, { action }).then((r) => r.data.org);

export const fetchAllUsers = () =>
  api.get("/admin/users").then((r) => r.data.users);

export const toggleUserActive = (id) =>
  api.patch(`/admin/users/${id}/toggle`).then((r) => r.data);

export const fetchReportsSummary = () =>
  api.get("/admin/reports/summary").then((r) => r.data);

export const fetchMapData = () =>
  api.get("/admin/map/data").then((r) => r.data.data);

export const fetchFraudAlerts = () =>
  api.get("/admin/fraud-alerts").then((r) => r.data.alerts);
