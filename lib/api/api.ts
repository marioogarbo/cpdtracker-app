import axios, {
  type AxiosInstance,
  type AxiosError,
  type AxiosRequestConfig,
} from "axios";
import { authLogout } from "../auth";

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
  details: ApiErrorDetail[];
  timestamp: string;
  requestId: string;
}

export interface ApiErrorResponse {
  error: ApiError;
}

export const BASEURL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://cpdtracker-backend-api-712513641417.australia-southeast1.run.app/api/v1";

const createApiClient = (): AxiosInstance => {
  const api = axios.create({
    baseURL: BASEURL,
    headers: {
      "Content-Type": "application/json",
    },
    withCredentials: true,
    timeout: 1000000,
  });

  // Request interceptor
  api.interceptors.request.use(
    (config) => {
      if (config.data instanceof FormData) {
        delete config.headers?.["Content-Type"];
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  let isRefreshing = false;
  let refreshQueue: Array<() => void> = [];

  const processQueue = () => {
    refreshQueue.forEach((callback) => callback());
    refreshQueue = [];
  };

  // Response interceptor
  api.interceptors.response.use(
    (response) => {
      return response;
    },
    async (error: AxiosError) => {
      const originalRequest = error.config as AxiosRequestConfig & {
        _retry?: boolean;
      };

      if (
        error.response?.status === 401 &&
        !originalRequest._retry &&
        !originalRequest.url?.includes("/auth/jwt/refresh/")
      ) {
        if (isRefreshing) {
          return new Promise((resolve) => {
            refreshQueue.push(() => {
              resolve(api(originalRequest));
            });
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          await api.post("/auth/jwt/refresh/");
          processQueue();
          return api(originalRequest);
        } catch (refreshError) {
          refreshQueue = [];
          await authLogout();
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      const apiError = error.response?.data as ApiErrorResponse;
      if (error.response?.status === 401) {
        await authLogout();
      }
      if (error.response?.status === 403) {
        // Handle 403 Forbidden error
        console.error("Access forbidden:", apiError);
      }

      return Promise.reject(apiError);
    }
  );

  return api;
};

const api = createApiClient();
export default api;
