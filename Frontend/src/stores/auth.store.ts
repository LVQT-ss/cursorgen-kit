import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authApi } from '@/lib/api/auth.api';
import type { User, Tokens, Wallet, Notification } from '@/types';

interface AuthState {
    user: User | null;
    tokens: Tokens | null;
    wallet: Wallet | null;
    notifications: Notification[];
    isAuthenticated: boolean;
    isLoading: boolean;
    isHydrated: boolean;

    // Actions
    login: (email: string, password: string) => Promise<void>;
    googleLogin: (credential: string) => Promise<void>;
    register: (data: any) => Promise<void>;
    logout: () => void;
    setTokens: (tokens: Tokens) => void;
    setUser: (user: User) => void;
    updateWalletBalance: (newBalance: number) => void;
    refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            tokens: null,
            wallet: null,
            notifications: [],
            isAuthenticated: false,
            isLoading: false,
            isHydrated: false,

            login: async (email, password) => {
                set({ isLoading: true });
                try {
                    const response = await authApi.login({ email, password });
                    const { user, accessToken, refreshToken, wallet, notifications } = response.data as any;

                    set({
                        user,
                        tokens: { accessToken, refreshToken },
                        wallet,
                        notifications: notifications || [],
                        isAuthenticated: true,
                        isLoading: false
                    });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            googleLogin: async (credential) => {
                set({ isLoading: true });
                try {
                    const response = await authApi.googleLogin(credential);
                    const { user, accessToken, refreshToken, wallet, notifications } = response.data as any;

                    set({
                        user,
                        tokens: { accessToken, refreshToken },
                        wallet,
                        notifications: notifications || [],
                        isAuthenticated: true,
                        isLoading: false
                    });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            register: async (data) => {
                set({ isLoading: true });
                try {
                    await authApi.register(data);
                    set({ isLoading: false });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            logout: () => {
                set({
                    user: null,
                    tokens: null,
                    wallet: null,
                    notifications: [],
                    isAuthenticated: false
                });
            },

            setTokens: (tokens) => set({ tokens }),
            setUser: (user) => set({ user }),

            updateWalletBalance: (newBalance: number) => {
                const currentUser = get().user;
                if (currentUser) {
                    set({ user: { ...currentUser, walletBalance: newBalance } });
                }
            },

            refreshUser: async () => {
                try {
                    const response = await authApi.getMe();
                    const userData = (response.data as any)?.data || response.data;
                    if (userData) {
                        set({ user: userData });
                    }
                } catch (error) {
                    console.error('[AuthStore] Failed to refresh user:', error);
                }
            },
        }),
        {
            name: 'auth-storage',
            storage: createJSONStorage(() => typeof window !== 'undefined' ? localStorage : sessionStorage),
            partialize: (state) => ({ tokens: state.tokens, user: state.user, isAuthenticated: state.isAuthenticated }),
            onRehydrateStorage: () => (state) => {
                if (state) {
                    state.isHydrated = true;
                }
            },
        }
    )
);

