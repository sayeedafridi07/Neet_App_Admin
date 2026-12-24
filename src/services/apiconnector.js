import axios from "axios";
import toast from "react-hot-toast";
import { getAppFromPath } from "../data/apps";

const ENABLE_API_LOGS = true;

const REFRESH_URL = "/auth/refresh";
const LOGIN_URL = "/auth/admin/login";

// ====================================
// TOKEN HELPERS
// ====================================

export const getAccessToken = () => localStorage.getItem("accessToken");
export const getRefreshToken = () => localStorage.getItem("refreshToken");

export const setTokens = ({ accessToken, refreshToken }) => {
  if (accessToken) localStorage.setItem("accessToken", accessToken);
  if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
};

export const clearTokens = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
};

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ====================================
// REQUEST INTERCEPTOR
// ====================================

axiosInstance.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const app = getAppFromPath(window.location.pathname);

    if (app) {
      config.headers["x-app"] = app.slug;
    }

    if (ENABLE_API_LOGS) {
      console.log("====================================");
      console.log("API REQUEST:", {
        method: config.method?.toUpperCase(),
        url: config.url,
        data: config.data,
        params: config.params,
      });
      console.log("====================================");
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// ====================================
// RESPONSE INTERCEPTOR
// ====================================

axiosInstance.interceptors.response.use(
  (response) => {
    if (ENABLE_API_LOGS) {
      console.log("====================================");
      console.log("API RESPONSE:", {
        status: response.status,
        url: response.config.url,
        data: response.data,
      });
      console.log("====================================");
    }

    return response;
  },

  async (error) => {
    if (ENABLE_API_LOGS) {
      console.log("====================================");
      console.log("API ERROR:", {
        status: error.response?.status,
        url: error.config?.url,
        data: error.response?.data,
      });
      console.log("====================================");
    }

    const originalRequest = error?.config;
    const url = originalRequest?.url || "";
    const isAuthRequest = url.includes(REFRESH_URL) || url.includes(LOGIN_URL);

    if (
      error?.response?.status !== 401 ||
      !originalRequest ||
      isAuthRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const accessToken = await refreshAccessToken();
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return axiosInstance(originalRequest);
    } catch {
      return Promise.reject(error);
    }
  },
);

// ====================================
// REFRESH HANDLING
// ====================================

// Shared promise so only one refresh call runs at a time; concurrent 401s await it.
let refreshPromise = null;
let isRedirectingToLogin = false;

const redirectToLogin = () => {
  clearTokens();
  localStorage.removeItem("profile");

  if (isRedirectingToLogin) return;
  isRedirectingToLogin = true;

  toast.error("Session expired. Please login again.", { duration: 4000 });

  setTimeout(() => {
    window.location.href = "/login";
  }, 1000);
};

const refreshAccessToken = () => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
      redirectToLogin();
      throw new Error("No refresh token");
    }

    try {
      // Plain axios call so it bypasses this instance's interceptors.
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}${REFRESH_URL}`,
        { refreshToken },
        { headers: { "Content-Type": "application/json" }, timeout: 10000 },
      );

      const payload = response.data?.data ?? response.data;
      const { accessToken, refreshToken: newRefreshToken } = payload || {};

      if (!accessToken || !newRefreshToken) {
        throw new Error("Invalid refresh response");
      }

      setTokens({ accessToken, refreshToken: newRefreshToken });
      return accessToken;
    } catch (refreshError) {
      redirectToLogin();
      throw refreshError;
    }
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
};

// ====================================
// API CONNECTOR
// ====================================

export const apiConnector = async ({
  method,
  url,
  bodyData,
  headers = {},
  params = {},
  timeout,
}) => {
  const response = await axiosInstance({
    method,
    url,
    data: bodyData,
    headers,
    params,
    ...(timeout !== undefined && { timeout }),
  });

  return response;
};
