import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth.store';
import { ApiErrorResponse } from '@/types';

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    (typeof window === 'undefined' ? 'http://127.0.0.1:3001/api/v1' : 'http://localhost:3001/api/v1');

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true, // For httpOnly cookies
});

// Mutex for refresh token to prevent race conditions
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (callback: (token: string) => void) => {
    refreshSubscribers.push(callback);
};

const onTokenRefreshed = (newToken: string) => {
    refreshSubscribers.forEach(callback => callback(newToken));
    refreshSubscribers = [];
};

const onRefreshFailed = () => {
    refreshSubscribers = [];
};

// Request interceptor
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // Note: useAuthStore might be undefined if called too early in module loading, 
        // but this callback runs later.
        const token = useAuthStore.getState().tokens?.accessToken;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Add locale header
        if (typeof window !== 'undefined') {
            const locale = document.cookie
                .split('; ')
                .find(row => row.startsWith('NEXT_LOCALE='))
                ?.split('=')[1] || 'vi';
            config.headers['Accept-Language'] = locale;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
    (response) => response.data,
    async (error: AxiosError<ApiErrorResponse>) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // Token expired - try refresh
        // Skip refresh for auth endpoints to avoid circular issues
        const isAuthEndpoint = originalRequest.url?.includes('/auth/login') ||
            originalRequest.url?.includes('/auth/register') ||
            originalRequest.url?.includes('/auth/logout') ||
            originalRequest.url?.includes('/auth/refresh') ||
            originalRequest.url?.includes('/auth/google');

        if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
            originalRequest._retry = true;

            // If already refreshing, wait for the new token
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    subscribeTokenRefresh((newToken: string) => {
                        originalRequest.headers.Authorization = `Bearer ${newToken}`;
                        resolve(apiClient(originalRequest));
                    });
                });
            }

            isRefreshing = true;

            try {
                // Get refresh token from store
                const refreshToken = useAuthStore.getState().tokens?.refreshToken;

                // If no refresh token, logout and redirect
                if (!refreshToken) {
                    isRefreshing = false;
                    onRefreshFailed();
                    useAuthStore.getState().logout();
                    if (typeof window !== 'undefined') {
                        window.location.href = '/login';
                    }
                    return Promise.reject(error);
                }

                // Direct axios call to avoid circular interceptor loops if using apiClient
                // We must send the refresh token in the body as per auth.api.ts
                const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken }, {
                    withCredentials: true,
                });

                // Update store with new token
                useAuthStore.getState().setTokens(data);

                isRefreshing = false;
                onTokenRefreshed(data.accessToken);

                // Retry original request
                originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;

                // We need to return the result of the new request
                // But apiClient returns response.data, so we should match that
                const response: any = await apiClient(originalRequest);
                return response; // returning the data directly because apiClient interceptor unwraps it
            } catch (refreshError) {
                isRefreshing = false;
                onRefreshFailed();
                useAuthStore.getState().logout();
                if (typeof window !== 'undefined') {
                    window.location.href = '/login';
                }
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);
