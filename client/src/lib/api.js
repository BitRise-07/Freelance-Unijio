import axios from "axios";

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL || "/api";
export const api = axios.create({
  baseURL: configuredBaseUrl.replace(/\/$/, ""),
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = document.cookie
    .split("; ")
    .find((part) => part.startsWith("unijio_csrf="))
    ?.split("=")[1];
  if (
    token &&
    ["post", "patch", "put", "delete"].includes(
      (config.method || "get").toLowerCase(),
    )
  ) {
    config.headers["X-CSRF-Token"] = decodeURIComponent(token);
  }
  return config;
});

export function errorMessage(error) {
  return (
    error?.response?.data?.message || "Something went wrong. Please try again."
  );
}
