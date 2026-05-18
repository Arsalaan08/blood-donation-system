import { apiFetch } from "./api";

export const createRequest = async (payload) => apiFetch("/api/requests", {
  method: "POST",
  body: payload,
});

export const fetchRequests = async () => apiFetch("/api/requests");
