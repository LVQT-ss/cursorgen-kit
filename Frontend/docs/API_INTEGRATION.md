# API Integration - Frontend

> Axios setup, TanStack Query và error handling patterns.

---

## 🔧 Axios Setup

### Client Configuration

```typescript
// lib/api/client.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth.store';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // For httpOnly cookies
});

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;
    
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
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, {
          withCredentials: true,
        });
        
        useAuthStore.getState().setAuth(
          useAuthStore.getState().user!,
          data.accessToken
        );
        
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);
```

### Type Definitions

```typescript
// types/api.types.ts
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  data: null;
  message: string;
  errorCode: string;
  errors?: FieldError[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FieldError {
  field: string;
  message: string;
}
```

---

## 📚 API Functions

### Auth API

```typescript
// lib/api/auth.api.ts
import { apiClient } from './client';
import type { User } from '@/types';

export const authApi = {
  async login(data: { email: string; password: string }) {
    return apiClient.post<ApiResponse<{
      user: User;
      accessToken: string;
      refreshToken: string;
    }>>('/auth/login', data);
  },

  async register(data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
  }) {
    return apiClient.post('/auth/register', data);
  },

  async logout() {
    return apiClient.post('/auth/logout');
  },

  async getMe() {
    return apiClient.get<ApiResponse<User>>('/auth/me');
  },
};
```

### Products API

```typescript
// lib/api/products.api.ts
import { apiClient } from './client';
import type { Product, ProductFilters, PaginatedResponse } from '@/types';

export const productsApi = {
  async getProducts(filters: ProductFilters) {
    return apiClient.get<PaginatedResponse<Product>>('/products', {
      params: filters,
    });
  },

  async getBySlug(slug: string) {
    return apiClient.get<ApiResponse<Product>>(`/products/${slug}`);
  },

  async getCategories() {
    return apiClient.get('/categories');
  },
};
```

### Orders API

```typescript
// lib/api/orders.api.ts
import { apiClient } from './client';
import type { Order, CreateOrderDto } from '@/types';

export const ordersApi = {
  async createOrder(data: CreateOrderDto) {
    return apiClient.post<ApiResponse<{
      order: Order;
      checkoutUrl: string;
    }>>('/orders', data);
  },

  async getOrders(params: { page?: number; limit?: number; status?: string }) {
    return apiClient.get('/orders', { params });
  },

  async getOrderDetail(orderNumber: string) {
    return apiClient.get<ApiResponse<Order>>(`/orders/${orderNumber}`);
  },
};
```

### Wallet API

```typescript
// lib/api/wallet.api.ts
import { apiClient } from './client';

export const walletApi = {
  async getWallet() {
    return apiClient.get('/wallet');
  },

  async getTransactions(params: { page?: number; limit?: number; type?: string }) {
    return apiClient.get('/wallet/transactions', { params });
  },

  async withdraw(data: {
    amount: number;
    bankName: string;
    bankAccount: string;
    bankHolder: string;
  }) {
    return apiClient.post('/wallet/withdraw', data);
  },

  async getWithdrawRequests() {
    return apiClient.get('/wallet/withdraw-requests');
  },
};
```

---

## ⚡ TanStack Query Setup

### Query Client

```typescript
// lib/query-client.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30,   // 30 minutes (cacheTime in v4)
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
```

### Query Provider

```tsx
// providers/QueryProvider.tsx
'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from '@/lib/query-client';

export function QueryProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools />}
    </QueryClientProvider>
  );
}
```

---

## 🪝 Query Hooks

### useProducts Hook

```typescript
// hooks/useProducts.ts
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import type { ProductFilters } from '@/types';

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => productsApi.getProducts(filters),
  });
}

export function useInfiniteProducts(filters: Omit<ProductFilters, 'page'>) {
  return useInfiniteQuery({
    queryKey: ['products', 'infinite', filters],
    queryFn: ({ pageParam = 1 }) =>
      productsApi.getProducts({ ...filters, page: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.meta.page < lastPage.meta.totalPages
        ? lastPage.meta.page + 1
        : undefined,
    initialPageParam: 1,
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => productsApi.getBySlug(slug),
    enabled: !!slug,
  });
}
```

### useOrders Hook

```typescript
// hooks/useOrders.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '@/lib/api/orders.api';
import { useCartStore } from '@/stores/cart.store';
import { toast } from 'sonner';

export function useOrders(params?: { status?: string }) {
  return useQuery({
    queryKey: ['orders', params],
    queryFn: () => ordersApi.getOrders(params || {}),
  });
}

export function useOrderDetail(orderNumber: string) {
  return useQuery({
    queryKey: ['order', orderNumber],
    queryFn: () => ordersApi.getOrderDetail(orderNumber),
    enabled: !!orderNumber,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  const clearCart = useCartStore((state) => state.clearCart);

  return useMutation({
    mutationFn: ordersApi.createOrder,
    onSuccess: (data) => {
      clearCart();
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      
      // Redirect to payment
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra');
    },
  });
}
```

### useWallet Hook

```typescript
// hooks/useWallet.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { walletApi } from '@/lib/api/wallet.api';
import { toast } from 'sonner';

export function useWallet() {
  return useQuery({
    queryKey: ['wallet'],
    queryFn: walletApi.getWallet,
  });
}

export function useWalletTransactions(params?: { type?: string }) {
  return useQuery({
    queryKey: ['wallet', 'transactions', params],
    queryFn: () => walletApi.getTransactions(params || {}),
  });
}

export function useWithdraw() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: walletApi.withdraw,
    onSuccess: () => {
      toast.success('Yêu cầu rút tiền đã được tạo');
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra');
    },
  });
}
```

---

## ❌ Error Handling

### Global Error Handler

```typescript
// lib/utils/error.ts
import { AxiosError } from 'axios';
import { toast } from 'sonner';

export function handleApiError(error: unknown, fallbackMessage = 'Có lỗi xảy ra') {
  if (error instanceof AxiosError) {
    const message = error.response?.data?.message || fallbackMessage;
    const errors = error.response?.data?.errors;
    
    if (errors?.length) {
      errors.forEach((e: { field: string; message: string }) => {
        toast.error(`${e.field}: ${e.message}`);
      });
    } else {
      toast.error(message);
    }
    
    return { message, errors };
  }
  
  toast.error(fallbackMessage);
  return { message: fallbackMessage, errors: null };
}
```

### Form Error Handling

```tsx
// Usage in form component
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
});

function LoginForm() {
  const form = useForm({
    resolver: zodResolver(schema),
  });

  const { mutate, isPending } = useMutation({
    mutationFn: authApi.login,
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const errors = error.response?.data?.errors;
      
      if (errors) {
        errors.forEach((e) => {
          form.setError(e.field as any, { message: e.message });
        });
      }
    },
  });

  return (
    <form onSubmit={form.handleSubmit((data) => mutate(data))}>
      {/* form fields */}
    </form>
  );
}
```

---

## 🔄 Loading States

### Skeleton Loading

```tsx
// components/features/product/ProductGridSkeleton.tsx
import { Skeleton } from '@/components/ui/skeleton';

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-video rounded-lg" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}
```

### Usage in Page

```tsx
// app/[locale]/accounts/page.tsx
'use client';

import { useProducts } from '@/hooks/useProducts';
import { ProductGrid } from '@/components/features/product/ProductGrid';
import { ProductGridSkeleton } from '@/components/features/product/ProductGridSkeleton';
import { ErrorState } from '@/components/common/ErrorState';

export default function ProductsPage() {
  const { data, isLoading, error } = useProducts({ status: 'ACTIVE' });

  if (isLoading) return <ProductGridSkeleton />;
  if (error) return <ErrorState error={error} />;
  
  return <ProductGrid products={data.data} />;
}
```

---

## 📴 Offline Support

### With Dexie.js Cache

```typescript
// hooks/useCachedProducts.ts
import { useQuery } from '@tanstack/react-query';
import { db } from '@/lib/db';
import { productsApi } from '@/lib/api/products.api';

const CACHE_TTL = 12 * 60 * 60 * 1000; // 12 hours

export function useCachedProducts(categoryId?: string) {
  return useQuery({
    queryKey: ['products', 'cached', categoryId],
    queryFn: async () => {
      // 1. Try cache first
      const cached = categoryId
        ? await db.products.where('categoryId').equals(categoryId).toArray()
        : await db.products.toArray();
      
      const now = Date.now();
      const isStale = cached.length === 0 ||
        cached.some(p => now - p.cachedAt > CACHE_TTL);
      
      // 2. Return cache if fresh
      if (!isStale && cached.length > 0) {
        return cached;
      }
      
      // 3. Fetch fresh data
      try {
        const response = await productsApi.getProducts({ categoryId });
        const products = response.data;
        
        // 4. Update cache
        await db.products.bulkPut(
          products.map(p => ({ ...p, cachedAt: now }))
        );
        
        return products;
      } catch (error) {
        // 5. Return stale cache if offline
        if (cached.length > 0) {
          console.warn('Offline: returning cached data');
          return cached;
        }
        throw error;
      }
    },
    staleTime: CACHE_TTL,
  });
}
```

---

*Last updated: 2026-01-23*
