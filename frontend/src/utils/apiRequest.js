import axios from "axios";
import { toast } from "sonner";
import { useAuthStore } from "../store/useAuthStore";

const apiRequest = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
});

const refreshRequest = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
});

export async function refreshAuthSession(refreshToken) {
  const { data } = await refreshRequest.post("/auth/refresh", undefined, {
    headers: {
      Authorization: `Bearer ${refreshToken}`,
      "X-Refresh-Token": refreshToken,
    },
  });
  return data;
}

// Add interceptor for requests
apiRequest.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    const refreshToken = useAuthStore.getState().refreshToken;
    const isRefreshOrLogout =
      config.url?.endsWith("/auth/refresh") ||
      config.url?.endsWith("/auth/logout");
    if (token && !isRefreshOrLogout) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (refreshToken && isRefreshOrLogout) {
      config.headers["X-Refresh-Token"] = refreshToken;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

//  Add interceptor for responses
let refreshPromise = null;

apiRequest.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        const { status, data } = error.response;

        const request = error.config;
        if (
          status === 401 &&
          data?.message === "Token expired" &&
          request &&
          !request._retry &&
          !request.url?.endsWith("/auth/refresh")
        ) {
          request._retry = true;
          try {
            if (!refreshPromise) {
              const refreshToken = useAuthStore.getState().refreshToken;
              if (!refreshToken) {
                throw new Error("Refresh token is not available.");
              }
              refreshPromise = refreshAuthSession(refreshToken)
                .then((refreshed) => {
                  useAuthStore.getState().setAuth({
                    ...refreshed.user,
                    token: refreshed.token,
                    refreshToken: refreshed.refreshToken,
                  });
                  return refreshed.token;
                })
                .finally(() => {
                  refreshPromise = null;
                });
            }
            const token = await refreshPromise;
            request.headers.Authorization = `Bearer ${token}`;
            return apiRequest(request);
          } catch (refreshError) {
            useAuthStore.getState().clearAuth();
            return Promise.reject(refreshError);
          }
        }

        const apiMessage = [data?.message, data?.error].find(
          (message) => typeof message === "string" && message.trim().length > 0,
        );
        toast.error(
          apiMessage ??
            (status === 429
              ? "Too many attempts. Retry later."
              : "An unexpected error occurred."),
        );
      } else {
        toast.error(error.message || "Unable to connect to the server.");
      }
    } else {
      toast.error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.",
      );
    }

    return Promise.reject(error);
  },
);

export default apiRequest;
