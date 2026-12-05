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

const retryableStartupPaths = new Set([
  "/auth/csrf",
  "/auth/login",
  "/auth/me",
  "/settings",
]);
const retryDelays = [500, 1000, 2000, 3000, 4000, 5000];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const path = (config?.url || "").split("?")[0].replace(/\/$/, "");
    const retryCount = config?._startupRetryCount || 0;
    const transientFailure = !error.response || error.response.status === 503;

    if (
      !config ||
      !retryableStartupPaths.has(path) ||
      !transientFailure ||
      retryCount >= retryDelays.length
    ) {
      return Promise.reject(error);
    }

    config._startupRetryCount = retryCount + 1;
    await new Promise((resolve) => setTimeout(resolve, retryDelays[retryCount]));
    return api.request(config);
  },
);

export function errorMessage(error) {
  return (
    error?.response?.data?.message || "Something went wrong. Please try again."
  );
}
