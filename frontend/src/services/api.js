import { API_BASE_URL } from "../config/apiConfig";

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

const getToken = () => localStorage.getItem("token");
const buildUrl = (endpoint) => endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint}`;

export async function apiFetch(endpoint, options = {}) {
  const url = buildUrl(endpoint);
  const token = getToken();

  const headers = {
    Accept: "application/json",
    ...options.headers,
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(options.body);
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const text = await response.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = text;
  }

  if (!response.ok) {
    const message = payload?.message || payload?.error || response.statusText;
    throw new ApiError(message || "API request failed", response.status, payload);
  }

  return payload;
}
