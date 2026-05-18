import { apiFetch } from "./api";

export const fetchAnalytics = async () => apiFetch("/api/analytics");
