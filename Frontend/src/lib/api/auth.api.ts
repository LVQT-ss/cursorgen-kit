import { apiClient } from './client';
import type { User, Tokens, ApiResponse } from '@/types';
import type { LoginFormData, RegisterFormData } from '@/lib/utils/validation';

export const authApi = {
    async login(data: LoginFormData) {
        return apiClient.post<any, ApiResponse<{
            user: User;
            accessToken: string;
            refreshToken: string;
            wallet: any;
            notifications: any[];
        }>>('/auth/login', data);
    },

    async googleLogin(credential: string) {
        return apiClient.post<any, ApiResponse<{
            user: User;
            accessToken: string;
            refreshToken: string;
            wallet: any;
            notifications: any[];
        }>>('/auth/google', { credential });
    },

    async register(data: RegisterFormData) {
        return apiClient.post<any, ApiResponse<{
            user: User;
            tokens: Tokens;
        }>>('/auth/register', data);
    },

    async logout() {
        return apiClient.post<any, ApiResponse<void>>('/auth/logout');
    },

    async getMe() {
        return apiClient.get<any, ApiResponse<User>>('/auth/me');
    },

    async refresh(refreshToken: string) {
        return apiClient.post<any, Tokens>('/auth/refresh', { refreshToken });
    }
};
