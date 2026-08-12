import api from "./api.js";

export const fetchMyTasks = () =>
  api.get("/tasks/vol/mine").then((r) => r.data.tasks);

export const fetchOrgTasks = () =>
  api.get("/tasks/org/mine").then((r) => r.data.tasks);

export const fetchApprovedVolunteers = () =>
  api.get("/organisations/volunteers").then((r) => r.data.volunteers);

export const createTask = (data) =>
  api.post("/tasks", data).then((r) => r.data.task);

export const checkInTask = (id) =>
  api.patch(`/tasks/${id}/checkin`).then((r) => r.data.task);

export const respondToTask = (id, action) =>
  api.patch(`/tasks/${id}/respond`, { action }).then((r) => r.data.task);

export const completeTask = (id, hoursLogged) =>
  api.patch(`/tasks/${id}/complete`, { hoursLogged }).then((r) => r.data.task);

export const updateTaskStatus = (id, status) =>
  api.patch(`/tasks/${id}/status`, { status }).then((r) => r.data.task);
