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

| Path | Component |
|------|-----------|
| `/vi/admin` | Dashboard |
| `/vi/admin/products` | Product Management |
| `/vi/admin/orders` | Order Management |
| `/vi/admin/topup-requests` | Topup Requests |
| `/vi/admin/skin-requests` | Skin Requests |
| `/vi/admin/withdraw-requests` | Withdraw Requests |
| `/vi/admin/users` | User Management |
| `/vi/admin/chat` | Chat Support |
| `/vi/admin/blog` | Blog Management |

---

## 🪝 Custom Hooks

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

*Last updated: 2026-01-23*
