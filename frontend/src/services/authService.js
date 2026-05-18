import { apiFetch } from "./api";

export const login = async (values) => apiFetch("/api/auth/login", {
  method: "POST",
  body: values,
});

export const signup = async (values) => apiFetch("/api/auth/signup", {
  method: "POST",
  body: values,
});

export const getProfile = async () => apiFetch("/api/auth/me");

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const setSession = ({ token, user }) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const getCurrentUser = () => {
  const raw = localStorage.getItem("user");
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
