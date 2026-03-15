# Frontend Architecture - KeyHay

> Component structure, State management và Routing.

---

## 🧩 Component Layers

| Layer | Mô tả | Ví dụ |
|-------|-------|-------|
| **UI** | Stateless, reusable | Button, Input, Card, Modal |
| **Features** | Business logic | ProductCard, LoginForm, CartDrawer |
| **Layouts** | Page structure | Header, Footer, MobileBottomNav |
| **Pages** | Entry points | `app/[locale]/accounts/page.tsx` |

---

## 📁 Components Structure

```
components/
├── ui/                     # shadcn/ui components
│   ├── button.tsx
│   ├── input.tsx
│   ├── card.tsx
│   ├── modal.tsx
│   ├── dropdown-menu.tsx
│   ├── toast.tsx
│   ├── skeleton.tsx
│   ├── badge.tsx
│   ├── avatar.tsx
│   ├── tabs.tsx
│   ├── pagination.tsx
│   └── ...
│
├── features/               # Feature components
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   └── RegisterForm.tsx
│   │
│   ├── product/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── ProductFilter.tsx
│   │   └── ProductDetail.tsx
│   │
│   ├── skin/
│   │   ├── SkinCard.tsx
│   │   ├── SkinGrid.tsx
│   │   ├── SkinFilter.tsx
│   │   └── TradeRequestForm.tsx
│   │
│   ├── topup/
│   │   ├── TopupServiceCard.tsx
│   │   ├── TopupForm.tsx
│   │   └── TopupAmountSelector.tsx
│   │
│   ├── cart/
│   │   ├── CartItem.tsx
│   │   ├── CartSummary.tsx
│   │   └── CartDrawer.tsx
│   │
│   ├── checkout/
│   │   ├── CheckoutForm.tsx
│   │   ├── PaymentMethodSelector.tsx
│   │   ├── TosCheckbox.tsx
│   │   └── OrderConfirmation.tsx
│   │
│   ├── chat/
│   │   ├── ChatWidget.tsx
│   │   ├── ChatWindow.tsx
│   │   ├── ChatMessage.tsx
│   │   └── ChatInput.tsx
│   │
│   ├── order/
│   │   ├── OrderCard.tsx
│   │   ├── OrderDetail.tsx
│   │   └── OrderStatusBadge.tsx
│   │
│   ├── wallet/
│   │   ├── WalletBalance.tsx
│   │   ├── TransactionList.tsx
│   │   └── WithdrawForm.tsx
│   │
│   └── notification/
│       ├── NotificationBell.tsx
│       └── NotificationDropdown.tsx
│
│   ├── admin/              # New Admin Portal Components
│   │   ├── AdminSidebar.tsx
│   │   ├── AdminHeader.tsx
│   │   ├── DashboardStats.tsx
│   │   ├── topup/
│   │   │   ├── TopupAdminTable.tsx
│   │   │   └── TopupActionDialog.tsx  # View decrypted credentials
│   │   ├── skins/
│   │   │   ├── SkinRequestTable.tsx
│   │   │   └── TradeConfirmModal.tsx
│   │   └── users/
│   │       └── UserListTable.tsx
│
├── layouts/
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── MobileBottomNav.tsx
│   └── LanguageToggle.tsx
│
├── common/
│   ├── Logo.tsx
│   ├── LoadingSpinner.tsx
│   ├── EmptyState.tsx
│   └── ErrorBoundary.tsx
│
└── seo/
    ├── ProductJsonLd.tsx
    ├── ArticleJsonLd.tsx
    ├── BreadcrumbJsonLd.tsx
    └── OrganizationJsonLd.tsx
```

---

## 📝 Component Template

```tsx
// components/features/product/ProductCard.tsx
'use client';

import { memo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils/format';
import { useCart } from '@/hooks/useCart';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  locale: string;
}

export const ProductCard = memo(function ProductCard({
  product,
  locale,
}: ProductCardProps) {
  const t = useTranslations('product');
  const { addItem } = useCart();

  const name = locale === 'vi' ? product.nameVi : product.nameEn;
  const slug = locale === 'vi' ? product.slugVi : product.slugEn;
  const pathPrefix = locale === 'vi' ? 'tai-khoan' : 'accounts';

  const handleAddToCart = () => {
    addItem(product);
  };

  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-shadow">
      <Link href={`/${locale}/${pathPrefix}/${slug}`}>
        <div className="relative aspect-video">
          <Image
            src={product.thumbnail || '/placeholder.png'}
            alt={name}
            fill
            className="object-cover group-hover:scale-105 transition-transform"
          />
          {product.originalPrice && (
            <Badge className="absolute top-2 right-2" variant="destructive">
              -{Math.round((1 - product.price / product.originalPrice) * 100)}%
            </Badge>
          )}
        </div>
      </Link>
      
      <CardContent className="p-4">
        <h3 className="font-semibold line-clamp-2 mb-2">{name}</h3>
        
        <div className="flex items-center gap-2 mb-3">
          <span className="text-primary font-bold">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-muted-foreground line-through text-sm">
              {formatCurrency(product.originalPrice)}
            </span>
          )}
        </div>
        
        <Button onClick={handleAddToCart} className="w-full">
          {t('addToCart')}
        </Button>
      </CardContent>
    </Card>
  );
});
```

---

## 🗄 State Management (Zustand)

### Auth Store

```typescript
// stores/auth.store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, Tokens, Wallet, Notification } from '@/types';

interface AuthState {
  user: User | null;
  tokens: Tokens | null;  // { accessToken, refreshToken }
  wallet: Wallet | null;
  notifications: Notification[];
  isAuthenticated: boolean;
  isLoading: boolean;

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

      login: async (email, password) => {
        set({ isLoading: true });
        const response = await authApi.login({ email, password });
        const { user, accessToken, refreshToken, wallet, notifications } = response.data;
        set({
          user,
          tokens: { accessToken, refreshToken },
          wallet,
          notifications: notifications || [],
          isAuthenticated: true,
          isLoading: false,
        });
      },

      // googleLogin, register, logout, setTokens, setUser,
      // updateWalletBalance, refreshUser ...
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ tokens: state.tokens, user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
```

### Cart Store

```typescript
// stores/cart.store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Product } from '@/types';

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;

  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;

  // Computed
  itemCount: () => number;
  totalPrice: () => number;

  // Cart drawer UI state
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isCartOpen: false,

      addItem: (product) => {
        const exists = get().items.find((item) => item.product.id === product.id);
        if (exists) {
          toast.info('Product already in cart');
          set({ isCartOpen: true });
          return;
        }
        set({ items: [...get().items, { product, quantity: 1 }], isCartOpen: true });
      },

      removeItem: (productId) => {
        set({ items: get().items.filter((item) => item.product.id !== productId) });
      },

      clearCart: () => set({ items: [] }),
      itemCount: () => get().items.reduce((count, item) => count + item.quantity, 0),
      totalPrice: () => get().items.reduce((total, item) => total + item.product.price * item.quantity, 0),
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      toggleCart: () => set({ isCartOpen: !get().isCartOpen }),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
```

### Chat (Hook-based, no store)

Chat does **not** use a Zustand store. Instead it uses the `useChat` hook (`hooks/useChat.ts`) and the `chatApi` client (`lib/api/chat.api.ts`).

```typescript
// hooks/useChat.ts — manages socket connection + API calls for chat
export function useChat(): UseChatReturn {
  // Returns: { isConnected, isLoading, messages, conversation,
  //            hasMoreMessages, sendMessage, initChat, loadMoreMessages, resetChat }
}

// hooks/useChat.ts — admin variant
export function useAdminChat(): UseAdminChatReturn {
  // Returns: { isConnected, conversations, loadConversations,
  //            activeConversation, setActiveConversation, messages,
  //            loadMessages, sendReply, escalations, clearEscalations }
}
```

---

## 🔀 Routing Table

### Public Routes

| Path (VI) | Path (EN) | Component |
|-----------|-----------|-----------|
| `/vi` | `/en` | Homepage |
| `/vi/tai-khoan` | `/en/accounts` | Product List |
| `/vi/tai-khoan/:slugVi` | `/en/accounts/:slugEn` | Product Detail |
| `/vi/nap-game` | `/en/topup` | Topup Services |
| `/vi/skin-cs2` | `/en/skins` | CS2 Skins |
| `/vi/bai-viet` | `/en/blog` | Blog List |
| `/vi/bai-viet/:slugVi` | `/en/blog/:slugEn` | Blog Post |
| `/vi/lien-he` | `/en/contact` | Contact |

### Auth Routes

| Path (VI) | Path (EN) | Component |
|-----------|-----------|-----------|
| `/vi/dang-nhap` | `/en/login` | Login |
| `/vi/dang-ky` | `/en/register` | Register |

### Protected Routes (User)

| Path (VI) | Path (EN) | Component |
|-----------|-----------|-----------|
| `/vi/gio-hang` | `/en/cart` | Cart |
| `/vi/thanh-toan` | `/en/checkout` | Checkout |
| `/vi/tai-khoan-cua-toi` | `/en/profile` | Profile |
| `/vi/don-hang` | `/en/orders` | Order History |
| `/vi/vi-tien` | `/en/wallet` | Wallet |

### Admin Routes

| Path | Component | Permission Required |
|------|-----------|-------------------|
| `/vi/admin` | Dashboard | `dashboard` |
| `/vi/admin/products` | Product Management | `products` |
| `/vi/admin/orders` | Order Management | `orders` |
| `/vi/admin/inventory` | Inventory | `inventory` |
| `/vi/admin/domain-types` | Domain Types | `domain_types` |
| `/vi/admin/categories` | Categories | `categories` |
| `/vi/admin/services` | Services | `services:*` (any) |
| `/vi/admin/skins` | CS2 Skins | `skins` |
| `/vi/admin/topup` | Service Orders | `topup_orders` |
| `/vi/admin/withdraw` | Withdrawals | `withdrawals` |
| `/vi/admin/users` | User Management | `users` |
| `/vi/admin/blog` | Blog Management | `blog` |
| `/vi/admin/logs` | Activity Logs | `logs` |
| `/vi/admin/chat` | Chat Support | `chat:*` (any) |
| `/vi/admin/comments` | Reviews | `comments` |
| `/vi/admin/settings` | Settings | `settings` |
| `/vi/admin/deposit-promotions` | Deposit Promotions | `deposit_promotions` |
| `/vi/admin/import` | Import Games | `import` |
| `/vi/admin/access-control` | Access Control | SUPER_ADMIN only |

#### Permission Format (View/Edit)

Each permission supports granular access:
- `key:view` — read-only access to the page
- `key:edit` — read + write (create/update/delete)
- `key` — legacy format, treated as full access (view + edit)

Route protection uses `hasAccess()` from `@/lib/permissions` which accepts any of the 3 formats.

#### Redirect Logic

- SUPER_ADMIN bypasses all permission checks
- ADMIN/STAFF without required permission → redirected to `getFirstPermittedRoute()` (first permitted page)
- ADMIN/STAFF with no permissions at all → redirected to homepage `/`

---

### Admin Features (Portal)
+
+### TopupAdminTable
+
+```tsx
+// components/admin/topup/TopupAdminTable.tsx
+'use client';
+
+// Displays list of PENDING/PROCESSING topup requests.
+// Columns: Request ID, Game, Amount, Price, User, Status, Actions.
+// Action "Process": Opens TopupActionDialog.
+```
+
+### TopupActionDialog
+
+```tsx
+// components/admin/topup/TopupActionDialog.tsx
+'use client';
+
+// 1. Call API GET /admin/:id/credentials to decrypt password.
+// 2. Display Username/Password for Staff to copy.
+// 3. Button "Mark Complete" -> PATCH /:id/status { status: 'COMPLETED' }.
+```
+
+### SkinRequestTable
+
+```tsx
+// components/features/admin/skins/SkinRequestTable.tsx
+'use client';
+
+// Displays list of PAID skin requests.
+// Shows: Skin Name, Steam Trade Link (Click to open).
+// Action "Confirm Sent": Updates status to WAITING_TRADE.
+```
+
+---
+
+## 🪝 Custom Hooks

### useAuth

```typescript
// hooks/useAuth.ts
import { useAuthStore } from '@/stores/auth.store';
import { authApi } from '@/lib/api/auth.api';

export function useAuth() {
  const { user, isAuthenticated, setAuth, logout } = useAuthStore();

  const login = async (email: string, password: string) => {
    const { user, accessToken, refreshToken } = await authApi.login({
      email,
      password,
    });
    setAuth(user, accessToken);
    // Save refresh token in httpOnly cookie (handled by API)
  };

  const register = async (data: RegisterData) => {
    const { user, accessToken } = await authApi.register(data);
    setAuth(user, accessToken);
  };

  return { user, isAuthenticated, login, register, logout };
}
```

### useProducts

```typescript
// hooks/useProducts.ts
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import type { ProductFilters } from '@/types';

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => productsApi.getProducts(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useProduct(slug: string, locale: string) {
  return useQuery({
    queryKey: ['product', slug, locale],
    queryFn: () => productsApi.getBySlug(slug),
    enabled: !!slug,
  });
}
```

---

## 🎨 TypeScript Types

```typescript
// types/index.ts

export interface User {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  avatar: string | null;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
  walletBalance: number;
  preferredLanguage: 'VI' | 'EN';
}

export interface Product {
  id: string;
  sku: string;
  slugVi: string;
  slugEn: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string | null;
  descriptionEn: string | null;
  price: number;
  originalPrice: number | null;
  currency: string;
  thumbnail: string | null;
  images: string[];
  stockCount: number;
  soldCount: number;
  category: Category;
  gameInfo: Record<string, any>;
}

export interface Category {
  id: string;
  slugVi: string;
  slugEn: string;
  nameVi: string;
  nameEn: string;
  image: string | null;
  children?: Category[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  paidAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REFUNDED';
```

---

## 💾 Local Database (Dexie.js - IndexedDB)

### Mục đích
- Cache data để giảm API calls (~80%)
- Offline fallback khi mất kết nối
- Tăng tốc độ load trang

### Cache TTL
**Tất cả data cache 12 tiếng**, sau đó refetch từ API.

### Database Schema

```typescript
// lib/db/index.ts
import Dexie, { Table } from 'dexie';

// Cached data interfaces
interface CachedCategory {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  image: string | null;
  parentId: string | null;
  children?: CachedCategory[];
  cachedAt: number;
}

interface CachedProduct {
  id: string;
  sku: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  price: number;
  originalPrice: number | null;
  currency: string;
  thumbnail: string | null;
  categoryId: string;
  stockCount: number;
  gameInfo: object | null;
  cachedAt: number;
}

interface CachedSkin {
  id: string;
  name: string;
  marketHashName: string;
  price: number;
  weapon: string;
  skinType: string;
  exterior: string;
  statTrak: boolean;
  image: string | null;
  isAvailable: boolean;
  cachedAt: number;
}

interface CachedTopupService {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  gameCode: string;
  image: string | null;
  pricingOptions: object[];
  cachedAt: number;
}

interface CachedBlogPost {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  excerptVi: string | null;
  excerptEn: string | null;
  thumbnail: string | null;
  categoryId: string;
  publishedAt: string;
  cachedAt: number;
}

interface CachedChatMessage {
  id: string;
  conversationId: string;
  content: string;
  contentType: string;
  senderType: string;
  senderId: string;
  createdAt: string;
  cachedAt: number;
}

interface ResponseCache {
    key: string;
    data: any;
    cachedAt: number; // TTL check
}

interface PendingAction {
  id: string;
  type: 'ADD_TO_CART' | 'REMOVE_FROM_CART' | 'UPDATE_CART';
  payload: object;
  createdAt: number;
  synced: boolean;
}

// Database class
class DailyAccDB extends Dexie {
  categories!: Table<CachedCategory>;
  products!: Table<CachedProduct>;
  skins!: Table<CachedSkin>;
  topupServices!: Table<CachedTopupService>;
  blogPosts!: Table<CachedBlogPost>;
  chatMessages!: Table<CachedChatMessage>;
  pendingActions!: Table<PendingAction>;
  response_cache!: Table<ResponseCache>;

  constructor() {
    super('KeyHayDB');

    this.version(1).stores({
      // Sử dụng cả slugVi và slugEn để có thể query theo cả 2 ngôn ngữ
      categories: 'id, slugVi, slugEn, parentId, cachedAt',
      products: 'id, slugVi, slugEn, sku, categoryId, price, cachedAt',
      skins: 'id, weapon, skinType, price, isAvailable, cachedAt',
      topupServices: 'id, slugVi, slugEn, gameCode, cachedAt',
      blogPosts: 'id, slugVi, slugEn, categoryId, publishedAt, cachedAt',
      chatMessages: 'id, conversationId, createdAt, cachedAt',
      pendingActions: 'id, type, synced, createdAt',
    });

    this.version(3).stores({
      response_cache: 'key, cachedAt' // Simple Key-Value store
    });
  }
}

export const db = new DailyAccDB();

// Cache TTL constant (12 hours)
export const CACHE_TTL = 12 * 60 * 60 * 1000; // 12 hours in ms
```

### Cache Strategy: Response Query Cache (Key-Value)

```typescript
// lib/db/query-cache.ts
import { db, CACHE_TTL } from './index';

export async function getCachedQuery<T>(
    key: string,
    fetchFn: () => Promise<T>,
    options?: { forceRefresh?: boolean; ttl?: number }
): Promise<T> {
    const table = db.response_cache;
    const ttl = options?.ttl || CACHE_TTL;

    // 1. Try to get from Cache
    try {
        const cachedItem = await table.get(key);
        const isStale = cachedItem && (Date.now() - cachedItem.cachedAt > ttl);

        // 2. Return Cache if valid
        if (cachedItem && !isStale && !options?.forceRefresh) {
            return cachedItem.data as T;
        }
    } catch (err) {
        console.warn('[Cache] Dexie read failed', err);
    }

    // 3. Fetch from Network
    const freshData = await fetchFn();

    // 4. Update Cache (Background)
    table.put({
        key,
        data: freshData,
        cachedAt: Date.now()
    }).catch(console.error);

    return freshData;
}
```

### Usage in Hooks

```typescript
// hooks/useProducts.ts
import { useQuery } from '@tanstack/react-query';
import { db, CACHE_TTL } from '@/lib/db';
import { getCachedOrFetch } from '@/lib/db/cache-utils';
import { productsApi } from '@/lib/api';

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: async () => {
      // Use Dexie cache with stale-while-revalidate
      return getCachedOrFetch(
        'products',
        () => productsApi.getProducts(filters).then(res => res.data)
      );
    },
    staleTime: CACHE_TTL,
  });
}

// hooks/useCategories.ts
export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      return getCachedOrFetch(
        'categories',
        () => categoriesApi.getAll().then(res => res.data)
      );
    },
    staleTime: CACHE_TTL,
  });
}
```

### Offline Mode

```typescript
// hooks/useNetworkStatus.ts
import { useState, useEffect } from 'react';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
```

---

## 🔍 SEO Implementation (Multilingual VI/EN)

### Dynamic Sitemap Generation

```typescript
// app/sitemap.ts
import { MetadataRoute } from 'next';
import { productsApi } from '@/lib/api/products.api';
import { blogApi } from '@/lib/api/blog.api';
import { categoriesApi } from '@/lib/api/categories.api';

// Sitemap fetches data via API clients (productsApi, blogApi, categoriesApi),
// NOT via Prisma. This is a frontend app — it has no direct database access.

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://KeyHay.com';

  // Fetch categories, products, blog posts via API
  const categories = await categoriesApi.getAll();
  const products = await productsApi.getProducts({ limit: 500 });
  const blogPosts = await blogApi.getPosts({ page: 1, limit: 100 });

  // Generate static routes (both locales), category URLs,
  // product URLs (with domain/category/slug structure), and blog URLs
  return [...staticRoutes, ...categoryUrls, ...productUrls, ...blogUrls];
}
```

### SEO Metadata Generation

```typescript
// app/[locale]/accounts/[slug]/page.tsx
import { Metadata } from 'next';

interface Props {
  params: { locale: string; slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = params;

  // Product data is fetched via API client (productsApi), not Prisma
  const product = await getProduct(slug, locale);

  if (!product) {
    return { title: 'Product Not Found' };
  }

  const title = locale === 'vi' ? product.nameVi : product.nameEn;
  const description = locale === 'vi' ? product.descriptionVi : product.descriptionEn;

  return {
    title: `${title} | KeyHay`,
    description: description?.substring(0, 160),
    alternates: {
      canonical: locale === 'vi'
        ? `/vi/tai-khoan/${product.slugVi}`
        : `/en/accounts/${product.slugEn}`,
      languages: {
        vi: `/vi/tai-khoan/${product.slugVi}`,
        en: `/en/accounts/${product.slugEn}`,
      },
    },
    openGraph: {
      title: `${title} | KeyHay`,
      description: description?.substring(0, 160),
      images: [{ url: product.thumbnail || '/default-product.jpg' }],
      locale: locale,
      alternateLocales: locale === 'vi' ? ['en'] : ['vi'],
    },
  };
}
```

### JSON-LD Structured Data

```typescript
// components/seo/ProductJsonLd.tsx
import { Product } from '@/types';

interface ProductJsonLdProps {
  product: Product;
  locale: string;
}

export function ProductJsonLd({ product, locale }: ProductJsonLdProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: locale === 'vi' ? product.nameVi : product.nameEn,
    description: locale === 'vi' ? product.descriptionVi : product.descriptionEn,
    image: product.images,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: product.currency,
      availability: product.stockCount > 0
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      condition: 'https://schema.org/NewCondition',
    },
    aggregateRating: product.soldCount > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: '4.8', // Tính từ reviews
      reviewCount: product.soldCount,
    } : undefined,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

// components/seo/ArticleJsonLd.tsx
import { BlogPost } from '@/types';

interface ArticleJsonLdProps {
  post: BlogPost;
  locale: string;
}

export function ArticleJsonLd({ post, locale }: ArticleJsonLdProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: locale === 'vi' ? post.titleVi : post.titleEn,
    description: locale === 'vi' ? post.excerptVi : post.excerptEn,
    image: post.thumbnail,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      '@type': 'Person',
      name: 'KeyHay Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'KeyHay',
      logo: {
        '@type': 'ImageObject',
        url: 'https://KeyHay.com/logo.png',
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
```

### SEO Checklist for Each Page Type

| Page Type | Title | Description | hreflang | OG Tags | JSON-LD | Sitemap |
|-----------|-------|-------------|----------|---------|---------|---------|
| Homepage | ✅ Dynamic | ✅ Dynamic | ✅ | ✅ | Organization | ✅ |
| Product List | ✅ Dynamic | ✅ Dynamic | ✅ | ✅ | - | ✅ |
| Product Detail | ✅ Dynamic | ✅ Dynamic | ✅ | ✅ | Product | ✅ |
| Blog List | ✅ Dynamic | ✅ Dynamic | ✅ | ✅ | - | ✅ |
| Blog Article | ✅ Dynamic | ✅ Dynamic | ✅ | ✅ | Article | ✅ |
| Topup Services | ✅ Dynamic | ✅ Dynamic | ✅ | ✅ | - | ✅ |
| CS2 Skins | ✅ Dynamic | ✅ Dynamic | ✅ | ✅ | Product | ✅ |

### Geo-based Locale Detection

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import { match } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';

const locales = ['vi', 'en'];
const defaultLocale = 'vi';

// Countries that should default to Vietnamese
const VIETNAMESE_COUNTRIES = ['VN'];

function getLocaleFromRequest(request: NextRequest): string {
  // 1. Check saved preference cookie
  const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value;
  if (cookieLocale && locales.includes(cookieLocale)) {
    return cookieLocale;
  }

  // 2. Geo-based detection (Vercel/Cloudflare provide this)
  const country = request.geo?.country || request.headers.get('cf-ipcountry');
  if (country) {
    if (VIETNAMESE_COUNTRIES.includes(country)) {
      return 'vi';
    }
    return 'en'; // Default to English for international
  }

  // 3. Accept-Language header fallback
  const negotiatorHeaders: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    negotiatorHeaders[key] = value;
  });

  const languages = new Negotiator({ headers: negotiatorHeaders }).languages();
  try {
    return match(languages, locales, defaultLocale);
  } catch {
    return defaultLocale;
  }
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Skip static files and API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return;
  }

  // Check if URL already has locale
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) return;

  // Redirect to appropriate locale
  const locale = getLocaleFromRequest(request);
  const newUrl = new URL(`/${locale}${pathname}`, request.url);

  const response = NextResponse.redirect(newUrl);

  // Save preference in cookie (30 days)
  response.cookies.set('NEXT_LOCALE', locale, {
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  });

  return response;
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
```

---

## ⚡ Performance Optimization

### Frontend Performance Rules
- Lazy load images với `next/image`
- Code splitting với dynamic imports
- Prefetch links quan trọng
- Debounce search input (300ms)

### Image Optimization
```typescript
// Automatic optimization with next/image
import Image from 'next/image';

<Image
  src="/product-image.jpg"
  alt="Product"
  width={400}
  height={300}
  priority // For above-the-fold images
  placeholder="blur" // Blur placeholder
  quality={85} // Quality optimization
/>
```

## 🔄 Notification System (useNotifications Hook)

### Overview
The notification system uses a single `useNotifications` hook (`hooks/useNotifications.ts`) that combines:
- Initial fetch of recent notifications from the API on mount
- Real-time WebSocket connection via socket.io-client for push events
- Toast notifications via sonner based on event type

### Architecture

```
useNotifications hook
  ├── API fetch on mount (notificationsApi.getAll)
  ├── Socket.io connection (auth with accessToken)
  │   ├── Listens: 'notification', 'notification:new'
  │   └── Shows toast per event type (order, payment, chat, etc.)
  └── Returns: { isConnected, notifications, unreadCount, markAsRead, markAllAsRead }
```

### Event Types & Toast Behavior

| Event Type | Toast Style | Additional Action |
|------------|------------|-------------------|
| `ORDER_CREATED` / `PAYMENT_SUCCESS` / `ORDER_COMPLETED` | success | refreshUser() |
| `ORDER_CANCELLED` | warning | refreshUser() |
| `ADMIN_NEW_ORDER` | info | — |
| `CHAT_NEW_MESSAGE` | default | — |

---

## 🔄 Sync System (Version-based Caching)

### Overview
The sync system uses version-based cache invalidation via `syncApi` (`lib/api/sync.api.ts`). There is no delta sync or background sync manager — caching is handled per-query through `getCachedQuery` and `getCachedOrFetch` utilities.

### Sync API

```typescript
// lib/api/sync.api.ts
export const syncApi = {
  async getVersions(): Promise<DataVersions> { ... },
  async getFullDump(): Promise<any> { ... },
};

// DataVersions: { products, categories, blog, skins, topupServices }
```

### Cache Invalidation Flow

```
1. Query made → check Dexie cache
2. If cache expired (TTL) → call syncApi.getVersions()
3. Compare server version vs local cachedAt timestamp
4. If server version > local → refetch from API, update cache
5. If server version ≤ local → renew TTL, serve cached data
6. On network failure → serve stale cache as fallback
```

### Key Files

| File | Purpose |
|------|---------|
| `lib/db/query-cache.ts` | `getCachedQuery()` — Response Cache (key-value) with version check |
| `lib/db/cache-utils.ts` | `getCachedOrFetch()` — Table-level cache with version check |
| `lib/api/sync.api.ts` | `getVersions()` + `getFullDump()` API calls |

---

### Code Splitting & Dynamic Imports
```typescript
// Dynamic import for heavy components
const HeavyComponent = dynamic(() => import('@/components/HeavyComponent'), {
  loading: () => <Skeleton />,
  ssr: false // Client-side only if needed
});

// Route-based code splitting (automatic with App Router)
```

### Prefetching Strategy
```typescript
// Prefetch on hover for better UX
<Link href="/products" prefetch>
  Products
</Link>

// Prefetch data for likely next pages
useEffect(() => {
  router.prefetch('/checkout');
}, []);
```

---

## Service Projects Architecture

### Admin Routes

| Route | Permission | Description |
|-------|-----------|-------------|
| `/admin/service-projects` | `service_projects` | Project list (table + kanban) with stats |
| `/admin/service-projects/[id]` | `service_projects` | Project detail (timeline + chat + actions) |

### Customer Dashboard Routes

| Route | Auth | Description |
|-------|------|-------------|
| `/service-projects` | Required | Đơn dịch vụ WEBAPP (danh sách) |
| `/service-projects/new` | Required | Form đặt dịch vụ (hỗ trợ `?type=WEB_DEV`) |
| `/service-projects/[id]` | Required | Chi tiết đơn + chat + actions |

### Entry Point từ trang chính

| Route | Description |
|-------|-------------|
| `/lam-web` (domain WEBAPP) | Trang dịch vụ chính, hiện CTA "Đặt dịch vụ ngay" với 3 nút dẫn tới `/service-projects/new?type=...` |

### Pages (không dùng component riêng)

| Page | Path | Purpose |
|------|------|---------|
| Order form | `app/[locale]/(main)/(dashboard)/service-projects/new/page.tsx` | Form đặt dịch vụ 4 bước |

> **Lưu ý**: `ServiceProjectForm.tsx` component cũ đã xóa, logic nằm trực tiếp trong `new/page.tsx`.

### API Layer

| File | Purpose |
|------|---------|
| `lib/api/service-projects.api.ts` | All service project API calls (customer + admin) |

### Data Flow

```
Domain Page (Làm Website) -> /service-projects/new?type=WEB_DEV
                                    |
                        serviceProjectsApi.create() -> POST /service-projects
                                                         |
Admin List Page <- serviceProjectsApi.adminGetAll() <- GET /service-projects/admin/all
                                                         |
Admin Detail   <- serviceProjectsApi.adminGetProject() <- GET /service-projects/admin/:id
    |-> Chat (adminSendMessage)
    |-> Quote (adminSendQuote)
    |-> Status (adminUpdateStatus)
    |-> Progress (adminUpdateProgress)
    |-> Delivery (adminUploadDelivery)
```

### Data Model

ServiceProject dùng `serviceType` (String) trực tiếp, KHÔNG relation tới `GameTopupService`.

---

*Last updated: 2026-02-27*
