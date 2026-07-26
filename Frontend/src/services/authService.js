import api from "./api.js";

export const registerUser = (data) => api.post("/auth/register", data);
export const loginUser    = (data) => api.post("/auth/login", data);
export const logoutUser   = ()     => api.post("/auth/logout");
export const getMe        = ()     => api.get("/auth/me");
export const updateProfile = (data) => api.patch("/auth/me", data).then((r) => r.data.user);
export const forgotPassword = (email) => api.post("/auth/forgot-password", { email });
export const resetPassword  = (token, password) => api.post("/auth/reset-password", { token, password });
