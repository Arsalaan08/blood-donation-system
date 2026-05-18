import { apiFetch } from "./api";

export const createResponse = async (payload) => apiFetch("/api/responses", {
  method: "POST",
  body: payload,
});

export const fetchResponses = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.requestId) query.set("requestId", params.requestId);
  const path = query.toString() ? `/api/responses?${query.toString()}` : "/api/responses";
  return apiFetch(path);
};
