// src/services/axiosContext.js

import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001";

console.log("🔧 API Base URL:", API_BASE_URL);

// ─────────────────────────────────────────────────────────────
// Axios Instance
// ─────────────────────────────────────────────────────────────
const axiosContext = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ─────────────────────────────────────────────────────────────
// Public Endpoints (NO auth required)
// Keep this list STRICTLY public only
// ─────────────────────────────────────────────────────────────
const PUBLIC_ENDPOINTS = [
  // Auth
  "/auth/signin",
  "/auth/signup",
  "/auth/forgetpassword",
  "/auth/reset",
  "/auth/verify-email",
  "/auth/refresh",

  // Plans
  "/plans",
  "/plans/candidate",
  "/plans/company",

  // Companies
  "/entreprises",
  "/entreprises/featured",

  // Jobs
  "/jobs",
  "/jobs/featured",
  "/jobs/recommended",
  "/jobs/category",
  "/company-jobs",
  "/offreemploi",

  // Static files
  "/static",
  "/uploads",

  // Chatbot (anonymous allowed)
  "/chatbot/chat",
  "/chatbot/match-skills",
  "/chatbot/match-cv",
];

// ─────────────────────────────────────────────────────────────
// Check if endpoint is public
// ─────────────────────────────────────────────────────────────
const isPublicEndpoint = (url = "") => {
  if (!url) return false;

  // Remove query params
  const cleanUrl = url.split("?")[0];

  return PUBLIC_ENDPOINTS.some(
    (endpoint) =>
      cleanUrl === endpoint ||
      cleanUrl.startsWith(endpoint + "/")
  );
};

// ─────────────────────────────────────────────────────────────
// Request Interceptor
// Add access token automatically
// ─────────────────────────────────────────────────────────────
axiosContext.interceptors.request.use(
  (config) => {
    const isPublic = isPublicEndpoint(config.url);

    const token =
      localStorage.getItem("access_token") ||
      localStorage.getItem("accessToken");

    // Debug logs
    console.log(
      `📤 ${config.method?.toUpperCase()} ${config.url}`
    );
    console.log(`   - Public: ${isPublic ? "YES" : "NO"}`);
    console.log(
      `   - Token: ${token ? "✅ Present" : "❌ Missing"}`
    );

    // Attach token ONLY to protected routes
    if (token && !isPublic) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("   - ✅ Authorization header added");
    }

    // Let browser automatically set multipart boundary
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => {
    console.error("❌ Request Interceptor Error:", error);
    return Promise.reject(error);
  }
);

// ─────────────────────────────────────────────────────────────
// Refresh Token Queue System
// ─────────────────────────────────────────────────────────────
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });

  failedQueue = [];
};

// ─────────────────────────────────────────────────────────────
// Response Interceptor
// Handle token refresh automatically
// ─────────────────────────────────────────────────────────────
axiosContext.interceptors.response.use(
  (response) => {
    // Debug success logs
    if (!isPublicEndpoint(response.config.url)) {
      console.log(
        `📥 ${response.config.method?.toUpperCase()} ${response.config.url} → ${response.status}`
      );
    }

    return response;
  },

  async (error) => {
    const originalRequest = error.config;

    // No request config
    if (!originalRequest) {
      return Promise.reject(error);
    }

    // Network Error
    if (error.code === "ERR_NETWORK") {
      console.error(
        "❌ Network Error — Backend unreachable at:",
        API_BASE_URL
      );

      return Promise.reject(error);
    }

    // Ignore retries for public endpoints
    if (isPublicEndpoint(originalRequest.url)) {
      return Promise.reject(error);
    }

    // Ignore auth endpoints
    if (
      originalRequest.url?.includes("/auth/signin") ||
      originalRequest.url?.includes("/auth/signup") ||
      originalRequest.url?.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    // Debug 401
    if (error.response?.status === 401) {
      console.error(
        "❌ 401 Unauthorized:",
        originalRequest.url
      );
    }

    // ─────────────────────────────────────────────────────────
    // Handle 401 Token Refresh
    // ─────────────────────────────────────────────────────────
    if (
      error.response?.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      // Already refreshing → queue requests
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;

            return axiosContext(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;

      try {
        const refreshToken =
          localStorage.getItem("refresh_token") ||
          localStorage.getItem("refreshToken");

        // No refresh token
        if (!refreshToken) {
          throw new Error("No refresh token available");
        }

        console.log("🔄 Refreshing access token...");

        // Refresh request
        const response = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {
            refreshToken,
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        // Flexible backend response parsing
        const newAccessToken =
          response.data?.data?.tokens?.accessToken ||
          response.data?.data?.accessToken ||
          response.data?.accessToken;

        const newRefreshToken =
          response.data?.data?.tokens?.refreshToken ||
          response.data?.data?.refreshToken ||
          response.data?.refreshToken;

        if (!newAccessToken) {
          throw new Error(
            "No access token returned from refresh API"
          );
        }

        // Store tokens
        localStorage.setItem(
          "access_token",
          newAccessToken
        );
        localStorage.setItem(
          "accessToken",
          newAccessToken
        );

        if (newRefreshToken) {
          localStorage.setItem(
            "refresh_token",
            newRefreshToken
          );
          localStorage.setItem(
            "refreshToken",
            newRefreshToken
          );
        }

        // Update default auth header
        axiosContext.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;

        // Retry queued requests
        processQueue(null, newAccessToken);

        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        console.log(
          "✅ Token refreshed successfully"
        );

        return axiosContext(originalRequest);
      } catch (refreshError) {
        console.error(
          "❌ Refresh token failed:",
          refreshError.message
        );

        processQueue(refreshError, null);

        // Clear storage
        localStorage.clear();
        sessionStorage.clear();

        // Redirect to login
        setTimeout(() => {
          window.location.href = "/login";
        }, 100);

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosContext;