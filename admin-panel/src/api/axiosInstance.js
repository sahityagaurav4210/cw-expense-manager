import axios from "axios";

const BFF_BASE_URL = import.meta.env.VITE_BFF_URL || "http://localhost:4000/api/v1";

let tokenAccessor = {
  getToken: () => null,
  onRefreshSuccess: () => {},
  onAuthFailure: () => {},
};

export const setAuthTokenAccessor = (accessor) => {
  tokenAccessor = accessor;
};

const axiosInstance = axios.create({
  baseURL: BFF_BASE_URL,
  withCredentials: true,
  headers: {
    "X-Portal": "ADMIN",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = tokenAccessor.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers["X-Portal"] = "ADMIN";
    return config;
  },
  (error) => Promise.reject(error)
);

let refreshPromise = null;

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response && error.response.status === 429) {
      const serverMsg =
        error.response.data?.message ||
        "Too many requests from this IP, please try again after 1 minute.";
      console.warn(`[429 Rate Limit]: ${serverMsg}`);
      error.message = serverMsg;
    }

    const url = originalRequest?.url || "";
    const isAuthEndpoint =
      url.includes("/auth/login") ||
      url.includes("/auth/verify-otp") ||
      url.includes("/auth/resend-otp") ||
      url.includes("/auth/switch-2fa") ||
      url.includes("/auth/logout") ||
      url.includes("/users/get-me");

    // Attempt silent refresh via HttpOnly admin_refresh_token cookie on 401
    if (
      error.response &&
      error.response.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .get(`${BFF_BASE_URL}/users/get-me`, {
              withCredentials: true,
              headers: { "X-Portal": "ADMIN" },
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const refreshRes = await refreshPromise;
        const newToken = refreshRes.data?.data?.accessToken;
        const refreshedUser = refreshRes.data?.data?.user;

        if (newToken && (refreshedUser?.role || "").toUpperCase() === "ADMIN") {
          tokenAccessor.onRefreshSuccess({
            user: refreshedUser,
            accessToken: newToken,
          });
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return axiosInstance(originalRequest);
        }

        tokenAccessor.onAuthFailure();
      } catch {
        tokenAccessor.onAuthFailure();
      }
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("cw-api-error", { detail: error }));
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
