# Frontend Architecture - DailyAcc247

> Component structure, State management và Routing.

---

## 🧩 Component Layers

| Layer | Mô tả | Ví dụ |
|-------|-------|-------|
| **UI** | Stateless, reusable | Button, Input, Card, Modal |
| **Features** | Business logic | ProductCard, LoginForm, CartDrawer |
| **Layouts** | Page structure | Header, Footer, Sidebar |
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
│   │   ├── RegisterForm.tsx
│   │   └── ForgotPasswordForm.tsx
│   │
│   ├── product/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── ProductFilter.tsx
│   │   ├── ProductDetail.tsx
│   │   └── ProductGallery.tsx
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
│   │   │   ├── TopupRequestTable.tsx
│   │   │   └── TopupActionModal.tsx  # View decrypted credentials
│   │   ├── skins/
│   │   │   ├── SkinRequestTable.tsx
│   │   │   └── TradeConfirmModal.tsx
│   │   └── users/
│   │       └── UserListTable.tsx
│
├── layouts/
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── Sidebar.tsx         # Admin
│   ├── MobileNav.tsx
│   └── LanguageSwitcher.tsx
│
├── common/
│   ├── Logo.tsx
│   ├── LoadingSpinner.tsx
│   ├── EmptyState.tsx
│   ├── ErrorBoundary.tsx
│   ├── PWAPrompt.tsx
│   └── OfflineIndicator.tsx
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
import { persist } from 'zustand/middleware';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  
  setAuth: (user: User, token: string) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      setAuth: (user, accessToken) => {
        set({ user, accessToken, isAuthenticated: true });
      },

      updateUser: (updates) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        }));
      },

      logout: () => {
        set({ user: null, accessToken: null, isAuthenticated: false });
      },
    }),
    { name: 'auth-storage' }
  )
);
```

### Cart Store

```typescript
// stores/cart.store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, CartItem } from '@/types';

interface CartState {
  items: CartItem[];
  
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Computed
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product) => {
        set((state) => {
          const existing = state.items.find(i => i.product.id === product.id);
          if (existing) {
            return {
              items: state.items.map(i =>
                i.product.id === product.id
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            };
          }
          return { items: [...state.items, { product, quantity: 1 }] };
        });
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter(i => i.product.id !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          items: state.items.map(i =>
            i.product.id === productId ? { ...i, quantity } : i
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      
      totalPrice: () =>
        get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    }),
    { name: 'cart-storage' }
  )
);
```

### Chat Store

```typescript
// stores/chat.store.ts
import { create } from 'zustand';
import type { Conversation, Message } from '@/types';

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Record<string, Message[]>;
  isOpen: boolean;
  unreadCount: number;
  
  setConversations: (conversations: Conversation[]) => void;
  setActiveConversation: (id: string | null) => void;
  addMessage: (conversationId: string, message: Message) => void;
  setMessages: (conversationId: string, messages: Message[]) => void;
  toggleChat: () => void;
  markAsRead: (conversationId: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messages: {},
  isOpen: false,
  unreadCount: 0,

  setConversations: (conversations) => {
    const unreadCount = conversations.reduce((sum, c) => sum + c.unreadCount, 0);
    set({ conversations, unreadCount });
  },

  setActiveConversation: (id) => set({ activeConversationId: id }),

  addMessage: (conversationId, message) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: [...(state.messages[conversationId] || []), message],
      },
    }));
  },

  setMessages: (conversationId, messages) => {
    set((state) => ({
      messages: { ...state.messages, [conversationId]: messages },
    }));
  },

  toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),

  markAsRead: (conversationId) => {
    set((state) => ({
      conversations: state.conversations.map(c =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      ),
      unreadCount: state.conversations
        .filter(c => c.id !== conversationId)
        .reduce((sum, c) => sum + c.unreadCount, 0),
    }));
  },
}));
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
+### TopupRequestTable
+
+```tsx
+// components/features/admin/topup/TopupRequestTable.tsx
+'use client';
+
+// Displays list of PENDING/PROCESSING topup requests.
+// Columns: Request ID, Game, Amount, Price, User, Status, Actions.
+// Action "Process": Opens TopupActionModal.
+```
+
+### TopupActionModal
+
+```tsx
+// components/features/admin/topup/TopupActionModal.tsx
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
- Offline support cho PWA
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
    super('DailyAcc247DB');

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
import { prisma } from '@/lib/prisma';

const BASE_URL = 'https://dailyacc247.com';

// Localized path mapping
const LOCALE_PATHS = {
  vi: {
    accounts: 'tai-khoan',
    topup: 'nap-game',
    skins: 'skin-cs2',
    blog: 'bai-viet',
    contact: 'lien-he',
  },
  en: {
    accounts: 'accounts',
    topup: 'topup',
    skins: 'skins',
    blog: 'blog',
    contact: 'contact',
  },
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = ['accounts', 'topup', 'skins', 'blog', 'contact'];

  // Homepage entries with hreflang
  const homepageEntries: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/vi`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
      alternates: {
        languages: { vi: `${BASE_URL}/vi`, en: `${BASE_URL}/en` },
      },
    },
    {
      url: `${BASE_URL}/en`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
      alternates: {
        languages: { vi: `${BASE_URL}/vi`, en: `${BASE_URL}/en` },
      },
    },
  ];

  // Static page entries with localized paths and hreflang
  const staticEntries: MetadataRoute.Sitemap = staticPages.flatMap(page => [
    {
      url: `${BASE_URL}/vi/${LOCALE_PATHS.vi[page as keyof typeof LOCALE_PATHS.vi]}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
      alternates: {
        languages: {
          vi: `${BASE_URL}/vi/${LOCALE_PATHS.vi[page as keyof typeof LOCALE_PATHS.vi]}`,
          en: `${BASE_URL}/en/${LOCALE_PATHS.en[page as keyof typeof LOCALE_PATHS.en]}`,
        },
      },
    },
    {
      url: `${BASE_URL}/en/${LOCALE_PATHS.en[page as keyof typeof LOCALE_PATHS.en]}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
      alternates: {
        languages: {
          vi: `${BASE_URL}/vi/${LOCALE_PATHS.vi[page as keyof typeof LOCALE_PATHS.vi]}`,
          en: `${BASE_URL}/en/${LOCALE_PATHS.en[page as keyof typeof LOCALE_PATHS.en]}`,
        },
      },
    },
  ]);

  // Dynamic: Products with slugVi/slugEn
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: { slugVi: true, slugEn: true, updatedAt: true },
  });

  const productEntries: MetadataRoute.Sitemap = products.flatMap(product => [
    {
      url: `${BASE_URL}/vi/tai-khoan/${product.slugVi}`,
      lastModified: product.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
      alternates: {
        languages: {
          vi: `${BASE_URL}/vi/tai-khoan/${product.slugVi}`,
          en: `${BASE_URL}/en/accounts/${product.slugEn}`,
        },
      },
    },
    {
      url: `${BASE_URL}/en/accounts/${product.slugEn}`,
      lastModified: product.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
      alternates: {
        languages: {
          vi: `${BASE_URL}/vi/tai-khoan/${product.slugVi}`,
          en: `${BASE_URL}/en/accounts/${product.slugEn}`,
        },
      },
    },
  ]);

  return [...homepageEntries, ...staticEntries, ...productEntries];
}
```

### SEO Metadata Generation

```typescript
// app/[locale]/accounts/[slug]/page.tsx
import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';

interface Props {
  params: { locale: string; slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = params;

  const product = await prisma.product.findFirst({
    where: {
      OR: [
        { slugVi: slug, status: 'ACTIVE' },
        { slugEn: slug, status: 'ACTIVE' },
      ],
    },
  });

  if (!product) {
    return { title: 'Product Not Found' };
  }

  const title = locale === 'vi' ? product.nameVi : product.nameEn;
  const description = locale === 'vi' ? product.descriptionVi : product.descriptionEn;

  const canonicalUrl = locale === 'vi'
    ? `/vi/tai-khoan/${product.slugVi}`
    : `/en/accounts/${product.slugEn}`;

  return {
    title: `${title} | DailyAcc247`,
    description: description?.substring(0, 160),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        vi: `/vi/tai-khoan/${product.slugVi}`,
        en: `/en/accounts/${product.slugEn}`,
      },
    },
    openGraph: {
      title: `${title} | DailyAcc247`,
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
      name: 'DailyAcc247 Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'DailyAcc247',
      logo: {
        '@type': 'ImageObject',
        url: 'https://dailyacc247.com/logo.png',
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

## 🔄 Hybrid Notification System (WebSocket + Smart Caching)

### Overview
Hybrid approach: WebSocket cho critical business events + smart polling fallback + 24h caching.

### Architecture

```
Frontend (IndexedDB + Memory) ↔ WebSocket + HTTP Polling ↔ Backend
       ↓                                        ↓
   Event-driven UI updates                Business events trigger
   Cache invalidation                     Push notifications
   Fallback polling                       Database changes
```

### 1. Notification Cache Manager

```typescript
// lib/cache/notification-cache.ts
export interface Notification {
  id: string;
  type: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  titleVi: string;
  titleEn: string;
  messageVi: string;
  messageEn: string;
  data?: any;
  isRead: boolean;
  createdAt: string;
}

export class NotificationCacheManager {
  private readonly CACHE_KEY = 'notifications';
  private readonly CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours
  private readonly MAX_CACHED = 100;

  async getNotifications(forceRefresh = false): Promise<Notification[]> {
    const cached = await this.getCachedNotifications();

    if (!cached || forceRefresh || this.isExpired(cached)) {
      return await this.fetchAndCacheNotifications();
    }

    return cached.data;
  }

  async getUnreadCount(): Promise<{ total: number; highPriority: number }> {
    const notifications = await this.getNotifications();
    const unread = notifications.filter(n => !n.isRead);

    return {
      total: unread.length,
      highPriority: unread.filter(n => n.priority === 'HIGH').length
    };
  }

  async markAsRead(notificationId: string): Promise<void> {
    const notifications = await this.getNotifications();
    const updated = notifications.map(n =>
      n.id === notificationId ? { ...n, isRead: true } : n
    );

    await this.saveToCache(updated);
    // Background sync
    api.put(`/notifications/${notificationId}/read`).catch(console.warn);
  }

  async invalidateCache(): Promise<void> {
    localStorage.removeItem(this.CACHE_KEY);
    queryClient.invalidateQueries(['notifications']);
  }

  private async getCachedNotifications(): Promise<{ data: Notification[]; timestamp: number } | null> {
    try {
      const stored = localStorage.getItem(this.CACHE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  private isExpired(cached: { timestamp: number }): boolean {
    return Date.now() - cached.timestamp > this.CACHE_TTL;
  }

  private async fetchAndCacheNotifications(): Promise<Notification[]> {
    const response = await api.get('/notifications?limit=50');
    const notifications = response.data;

    await this.saveToCache(notifications);
    return notifications;
  }

  private async saveToCache(notifications: Notification[]): Promise<void> {
    try {
      const recent = notifications
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, this.MAX_CACHED);

      const cached = {
        data: recent,
        timestamp: Date.now()
      };

      localStorage.setItem(this.CACHE_KEY, JSON.stringify(cached));
    } catch (error) {
      console.warn('Failed to cache notifications:', error);
    }
  }
}

export const notificationCache = new NotificationCacheManager();
```

### 2. WebSocket Manager for Critical Events

```typescript
// lib/websocket/notification-socket.ts
import { io, Socket } from 'socket.io-client';
import { notificationCache } from '@/lib/cache/notification-cache';

export class NotificationWebSocketManager {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;

  connect(token: string): void {
    if (this.socket?.connected) return;

    this.socket = io(process.env.NEXT_PUBLIC_WS_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      timeout: 5000,
    });

    this.setupEventListeners();
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    // Critical business events
    this.socket.on('order:placed', (data) => {
      showToast('Đặt hàng thành công!', 'success');
      notificationCache.invalidateCache();
      updateOrderStatus(data.orderId, 'PLACED');
      router.push(`/orders/${data.orderNumber}`);
    });

    this.socket.on('order:completed', (data) => {
      showToast('Nhận hàng thành công!', 'success');
      notificationCache.invalidateCache();
      showAccountCredentials(data.deliveredData);
    });

    this.socket.on('payment:failed', (data) => {
      showToast(`Thanh toán thất bại: ${data.reason}`, 'error');
      notificationCache.invalidateCache();
      router.push(`/checkout/${data.orderId}`);
    });

    // Connection management
    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      pollingManager?.stop();
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      pollingManager?.start();
    });
  }
}

export const notificationSocket = new NotificationWebSocketManager();
```

### 3. Performance Benefits

| **Method** | **API Calls/User/Day** | **Critical Event Latency** | **Battery Impact** |
|------------|------------------------|---------------------------|-------------------|
| **Old Polling (30s)** | 2,880 | 30s | High |
| **WebSocket Only** | 1-5 | <0.1s | Low |
| **Hybrid (Current)** | 2-6 | <0.1s (critical), 10min (others) | Low |

---

## 🔄 Delta Sync System (Thay thế Full Sync)

### Overview
Delta Sync thay thế việc sync full data mỗi 12 tiếng bằng cách chỉ sync **changes** từ lần cuối.

### Architecture

```
Frontend (IndexedDB) ↔ Delta API ↔ Backend (Change Tracking)
       ↓                        ↓               ↓
   Apply Changes        Return Only Changes    Auto-track via Triggers
   (INSERT/UPDATE/DELETE)    Since timestamp      Database Triggers
```

### 1. Version Check (Smart Invalidation)

```typescript
// lib/db/sync-manager.ts
import { db } from './index';
import { apiClient } from '@/lib/api/client';

export class SyncManager {
  private lastSyncTimes = new Map<string, string>();
  private versions = new Map<string, string>();

  constructor() {
    this.loadSyncState();
  }

  // Check if data is stale before syncing
  async shouldSync(tableName: string): Promise<boolean> {
    try {
      const serverVersions = await apiClient.get('/sync/versions');
      const serverVersion = serverVersions.data[tableName]?.version;

      const localVersion = this.versions.get(tableName);

      if (serverVersion !== localVersion) {
        console.log(`${tableName} changed: ${localVersion} → ${serverVersion}`);
        return true;
      }

      return false;
    } catch (error) {
      console.warn('Version check failed, assuming stale');
      return true;
    }
  }

  // Update local version after successful sync
  updateVersion(tableName: string, version: string) {
    this.versions.set(tableName, version);
    this.saveSyncState();
  }

  // Get last sync time for delta requests
  getLastSyncTime(tableName: string): string {
    return this.lastSyncTimes.get(tableName) || new Date(0).toISOString();
  }

  // Update last sync time
  updateLastSyncTime(tableName: string, timestamp: string) {
    this.lastSyncTimes.set(tableName, timestamp);
    this.saveSyncState();
  }

  private loadSyncState() {
    try {
      const stored = localStorage.getItem('sync_state');
      if (stored) {
        const state = JSON.parse(stored);
        this.lastSyncTimes = new Map(state.lastSyncTimes || []);
        this.versions = new Map(state.versions || []);
      }
    } catch (error) {
      console.warn('Failed to load sync state');
    }
  }

  private saveSyncState() {
    try {
      const state = {
        lastSyncTimes: Array.from(this.lastSyncTimes),
        versions: Array.from(this.versions)
      };
      localStorage.setItem('sync_state', JSON.stringify(state));
    } catch (error) {
      console.warn('Failed to save sync state');
    }
  }
}

export const syncManager = new SyncManager();
```

### 2. Delta Sync Implementation

```typescript
// lib/db/delta-sync.ts
import { db } from './index';
import { apiClient } from '@/lib/api/client';
import { syncManager } from './sync-manager';

export interface DeltaChange {
  type: 'INSERT' | 'UPDATE' | 'DELETE';
  id: string;
  data?: any;
}

export interface DeltaResponse {
  changes: DeltaChange[];
  hasMore: boolean;
  nextSince: string;
  totalChanges: number;
}

export class DeltaSync {
  // Main delta sync method
  async syncTable(tableName: string): Promise<void> {
    // 1. Check if sync needed
    const needsSync = await syncManager.shouldSync(tableName);
    if (!needsSync) {
      console.log(`${tableName} is up to date`);
      return;
    }

    // 2. Get last sync time
    const lastSync = syncManager.getLastSyncTime(tableName);
    let nextSince = lastSync;
    let totalChanges = 0;

    try {
      // 3. Fetch delta changes (with pagination)
      do {
        const response = await apiClient.get(`/${tableName}/delta`, {
          params: { since: nextSince, limit: 100 }
        });

        const delta: DeltaResponse = response.data;

        // 4. Apply changes to IndexedDB
        await this.applyChanges(tableName, delta.changes);

        // 5. Update progress
        nextSince = delta.nextSince;
        totalChanges += delta.totalChanges;

        // 6. Update sync state
        syncManager.updateLastSyncTime(tableName, nextSince);

      } while (false); // For now, single batch. Add pagination later if needed

      // 7. Update version
      const versions = await apiClient.get('/sync/versions');
      syncManager.updateVersion(tableName, versions.data[tableName]?.version);

      console.log(`Synced ${totalChanges} changes for ${tableName}`);

    } catch (error) {
      console.error(`Delta sync failed for ${tableName}:`, error);
      throw error;
    }
  }

  // Apply changes to IndexedDB
  private async applyChanges(tableName: string, changes: DeltaChange[]): Promise<void> {
    const table = db[tableName];

    // Process in batches to avoid blocking UI
    const batchSize = 50;

    for (let i = 0; i < changes.length; i += batchSize) {
      const batch = changes.slice(i, i + batchSize);

      // Use transaction for batch operations
      await db.transaction('rw', table, async () => {
        for (const change of batch) {
          const dataWithTimestamp = {
            ...change.data,
            cachedAt: Date.now()
          };

          switch (change.type) {
            case 'INSERT':
              await table.put(dataWithTimestamp);
              break;

            case 'UPDATE':
              await table.update(change.id, dataWithTimestamp);
              break;

            case 'DELETE':
              await table.delete(change.id);
              break;
          }
        }
      });

      // Yield to main thread
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }

  // Sync all tables
  async syncAll(): Promise<void> {
    const tables = ['products', 'categories', 'skins', 'topupServices', 'blogPosts'];

    for (const tableName of tables) {
      try {
        await this.syncTable(tableName);
      } catch (error) {
        console.error(`Failed to sync ${tableName}, continuing with others`);
        // Continue with other tables even if one fails
      }
    }
  }

  // Force full sync (fallback for corrupted data)
  async forceFullSync(tableName: string): Promise<void> {
    try {
      const response = await apiClient.post(`/sync/full-sync`, { table: tableName });
      console.log(`Forced full sync for ${tableName}`);

      // Clear local data and trigger full refresh
      await db[tableName].clear();
      await this.syncTable(tableName);

    } catch (error) {
      console.error(`Force full sync failed for ${tableName}:`, error);
      throw error;
    }
  }
}

export const deltaSync = new DeltaSync();
```

### 3. Background Sync Manager

```typescript
// lib/db/background-sync.ts
import { deltaSync } from './delta-sync';

export class BackgroundSyncManager {
  private syncInterval: NodeJS.Timeout | null = null;
  private readonly SYNC_INTERVAL = 5 * 60 * 1000; // 5 minutes

  start() {
    console.log('Starting background sync manager');

    // Initial sync
    this.performSync();

    // Periodic sync
    this.syncInterval = setInterval(() => {
      this.performSync();
    }, this.SYNC_INTERVAL);

    // Sync when app becomes visible
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.performSync();
      }
    });

    // Sync when coming back online
    window.addEventListener('online', () => {
      console.log('Back online, syncing data');
      this.performSync();
    });
  }

  stop() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  private async performSync() {
    if (!navigator.onLine) {
      console.log('Offline, skipping sync');
      return;
    }

    try {
      console.log('Performing background delta sync');
      await deltaSync.syncAll();
      console.log('Background sync completed');
    } catch (error) {
      console.error('Background sync failed:', error);
      // Don't show error to user for background sync
    }
  }
}

export const backgroundSync = new BackgroundSyncManager();
```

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
