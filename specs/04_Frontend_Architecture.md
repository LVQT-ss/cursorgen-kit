# 04. Frontend Architecture - DailyAcc247

> **Mục đích**: Hướng dẫn chi tiết cách tổ chức code phía Frontend, đảm bảo code sạch, dễ maintain và SEO tốt.

---

## 🎯 Tổng quan

**Framework**: Next.js 14 (App Router)
**Features**:
- Server-Side Rendering (SSR) cho SEO
- Internationalization (i18n) với routing `/vi/`, `/en/`
- Progressive Web App (PWA)
- Responsive design (Mobile-first)

---

## 📁 Cấu trúc thư mục chi tiết

```
Frontend/
├── public/
│   ├── icons/                    # PWA icons (các kích thước)
│   │   ├── icon-72x72.png
│   │   ├── icon-96x96.png
│   │   ├── icon-128x128.png
│   │   ├── icon-144x144.png
│   │   ├── icon-152x152.png
│   │   ├── icon-192x192.png
│   │   ├── icon-384x384.png
│   │   └── icon-512x512.png
│   ├── images/                   # Static images
│   ├── fonts/                    # Custom fonts
│   ├── manifest.json             # PWA manifest
│   └── robots.txt                # SEO robots
│
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── [locale]/            # i18n dynamic segment
│   │   │   ├── layout.tsx       # Root layout với providers
│   │   │   ├── page.tsx         # Homepage
│   │   │   ├── not-found.tsx    # 404 page
│   │   │   │
│   │   │   ├── (auth)/          # Auth group (no layout)
│   │   │   │   ├── login/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── register/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── forgot-password/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── (main)/          # Main group (shared layout)
│   │   │   │   ├── layout.tsx   # Header + Footer
│   │   │   │   │
│   │   │   │   ├── accounts/    # Bán tài khoản game
│   │   │   │   │   ├── page.tsx           # List
│   │   │   │   │   └── [slug]/
│   │   │   │   │       └── page.tsx       # Detail
│   │   │   │   │
│   │   │   │   ├── topup/       # Nạp tiền game
│   │   │   │   │   ├── page.tsx           # Services list
│   │   │   │   │   └── [slug]/
│   │   │   │   │       └── page.tsx       # Topup form
│   │   │   │   │
│   │   │   │   ├── skins/       # Bán skin CS2
│   │   │   │   │   ├── page.tsx           # List
│   │   │   │   │   └── [id]/
│   │   │   │   │       └── page.tsx       # Detail + Trade
│   │   │   │   │
│   │   │   │   ├── cart/        # Giỏ hàng
│   │   │   │   │   └── page.tsx
│   │   │   │   │
│   │   │   │   ├── checkout/    # Thanh toán
│   │   │   │   │   └── page.tsx
│   │   │   │   │
│   │   │   │   ├── blog/        # Blog
│   │   │   │   │   ├── page.tsx           # List
│   │   │   │   │   └── [slug]/
│   │   │   │   │       └── page.tsx       # Article
│   │   │   │   │
│   │   │   │   └── contact/     # Liên hệ
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── (user)/          # User protected routes
│   │   │   │   ├── layout.tsx   # Auth check middleware
│   │   │   │   │
│   │   │   │   ├── profile/
│   │   │   │   │   └── page.tsx
│   │   │   │   │
│   │   │   │   ├── orders/
│   │   │   │   │   ├── page.tsx           # Order history
│   │   │   │   │   └── [orderNumber]/
│   │   │   │   │       └── page.tsx       # Order detail
│   │   │   │   │
│   │   │   │   ├── topup-history/
│   │   │   │   │   └── page.tsx
│   │   │   │   │
│   │   │   │   └── notifications/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   └── admin/           # Admin protected routes
│   │   │       ├── layout.tsx   # Admin layout + sidebar
│   │   │       ├── page.tsx     # Dashboard
│   │   │       ├── products/
│   │   │       ├── orders/
│   │   │       ├── topup-requests/
│   │   │       ├── skin-requests/
│   │   │       ├── users/
│   │   │       ├── chat/
│   │   │       ├── blog/
│   │   │       └── settings/
│   │   │
│   │   ├── api/                 # API Routes (webhooks only)
│   │   │   └── webhooks/
│   │   │       ├── payos/
│   │   │       │   └── route.ts
│   │   │       └── paypal/
│   │   │           └── route.ts
│   │   │
│   │   ├── layout.tsx           # Root layout (html, body)
│   │   ├── globals.css          # Global styles + Tailwind
│   │   └── sitemap.ts           # Dynamic sitemap for SEO
│   │
│   ├── components/
│   │   ├── ui/                  # Base UI components (shadcn/ui)
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── modal.tsx
│   │   │   ├── dropdown.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── pagination.tsx
│   │   │   └── ...
│   │   │
│   │   ├── features/            # Feature-specific components
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   ├── RegisterForm.tsx
│   │   │   │   └── ForgotPasswordForm.tsx
│   │   │   │
│   │   │   ├── product/
│   │   │   │   ├── ProductCard.tsx
│   │   │   │   ├── ProductGrid.tsx
│   │   │   │   ├── ProductFilter.tsx
│   │   │   │   ├── ProductDetail.tsx
│   │   │   │   └── ProductGallery.tsx
│   │   │   │
│   │   │   ├── skin/
│   │   │   │   ├── SkinCard.tsx
│   │   │   │   ├── SkinGrid.tsx
│   │   │   │   ├── SkinFilter.tsx
│   │   │   │   └── TradeRequestForm.tsx
│   │   │   │
│   │   │   ├── topup/
│   │   │   │   ├── TopupServiceCard.tsx
│   │   │   │   ├── TopupForm.tsx
│   │   │   │   └── TopupAmountSelector.tsx
│   │   │   │
│   │   │   ├── cart/
│   │   │   │   ├── CartItem.tsx
│   │   │   │   ├── CartSummary.tsx
│   │   │   │   └── CartDrawer.tsx
│   │   │   │
│   │   │   ├── checkout/
│   │   │   │   ├── CheckoutForm.tsx
│   │   │   │   ├── PaymentMethodSelector.tsx
│   │   │   │   └── OrderConfirmation.tsx
│   │   │   │
│   │   │   ├── chat/
│   │   │   │   ├── ChatWidget.tsx        # Floating chat button
│   │   │   │   ├── ChatWindow.tsx
│   │   │   │   ├── ChatMessage.tsx
│   │   │   │   └── ChatInput.tsx
│   │   │   │
│   │   │   ├── order/
│   │   │   │   ├── OrderCard.tsx
│   │   │   │   ├── OrderDetail.tsx
│   │   │   │   └── OrderStatusBadge.tsx
│   │   │   │
│   │   │   ├── blog/
│   │   │   │   ├── BlogCard.tsx
│   │   │   │   ├── BlogList.tsx
│   │   │   │   └── BlogContent.tsx
│   │   │   │
│   │   │   └── notification/
│   │   │       ├── NotificationBell.tsx
│   │   │       ├── NotificationDropdown.tsx
│   │   │       └── NotificationItem.tsx
│   │   │
│   │   ├── layouts/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Sidebar.tsx          # Admin sidebar
│   │   │   ├── MobileNav.tsx
│   │   │   └── LanguageSwitcher.tsx
│   │   │
│   │   └── common/
│   │       ├── Logo.tsx
│   │       ├── LoadingSpinner.tsx
│   │       ├── EmptyState.tsx
│   │       ├── ErrorBoundary.tsx
│   │       ├── SEO.tsx
│   │       └── PWAPrompt.tsx        # Install PWA prompt
│   │
│   ├── hooks/                   # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   ├── useChat.ts
│   │   ├── useNotifications.ts
│   │   ├── useSocket.ts
│   │   ├── useDebounce.ts
│   │   ├── useLocalStorage.ts
│   │   ├── useMediaQuery.ts
│   │   └── useTranslation.ts    # Wrapper for next-intl
│   │
│   ├── lib/                     # Utilities & Configs
│   │   ├── api/
│   │   │   ├── client.ts        # Axios instance
│   │   │   ├── auth.api.ts
│   │   │   ├── products.api.ts
│   │   │   ├── orders.api.ts
│   │   │   ├── skins.api.ts
│   │   │   ├── topup.api.ts
│   │   │   ├── chat.api.ts
│   │   │   ├── blog.api.ts
│   │   │   └── user.api.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── cn.ts            # Tailwind class merger
│   │   │   ├── format.ts        # Format currency, date
│   │   │   ├── validation.ts    # Zod schemas
│   │   │   └── constants.ts     # App constants
│   │   │
│   │   ├── socket.ts            # Socket.io client setup
│   │   └── query-client.ts      # TanStack Query config
│   │
│   ├── stores/                  # Zustand stores
│   │   ├── auth.store.ts
│   │   ├── cart.store.ts
│   │   ├── chat.store.ts
│   │   └── ui.store.ts          # UI state (modals, drawers)
│   │
│   ├── types/                   # TypeScript types
│   │   ├── api.types.ts         # API response types
│   │   ├── user.types.ts
│   │   ├── product.types.ts
│   │   ├── order.types.ts
│   │   ├── payment.types.ts
│   │   └── index.ts             # Re-exports
│   │
│   ├── providers/               # React Context Providers
│   │   ├── QueryProvider.tsx    # TanStack Query
│   │   ├── AuthProvider.tsx
│   │   ├── SocketProvider.tsx
│   │   └── ToastProvider.tsx
│   │
│   ├── i18n/                    # Internationalization
│   │   ├── config.ts
│   │   ├── request.ts           # Server-side i18n
│   │   └── navigation.ts        # Localized navigation
│   │
│   └── middleware.ts            # Next.js middleware
│
├── messages/                    # i18n JSON files
│   ├── vi.json
│   └── en.json
│
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── postcss.config.js
└── package.json
```

---

## 🧩 Component Architecture

### Phân loại Components

| Layer | Mô tả | Ví dụ |
|-------|-------|-------|
| **UI Components** | Stateless, reusable, no business logic | Button, Input, Card, Modal |
| **Feature Components** | Chứa business logic, compose từ UI | ProductCard, LoginForm |
| **Layout Components** | Cấu trúc trang | Header, Footer, Sidebar |
| **Page Components** | Entry point, data fetching | `app/[locale]/accounts/page.tsx` |

### Component Template

```tsx
// components/features/product/ProductCard.tsx

'use client'; // Chỉ khi cần client-side interactivity

import { memo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Card, CardContent, CardFooter } from '@/components/ui/card';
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
  locale 
}: ProductCardProps) {
  const t = useTranslations('product');
  const { addItem } = useCart();

  const name = locale === 'vi' ? product.nameVi : product.nameEn;
  const isOutOfStock = product.stockCount === 0;

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-lg">
      <Link href={`/${locale}/accounts/${product.slug}`}>
        <div className="relative aspect-video overflow-hidden">
          <Image
            src={product.thumbnail || '/images/placeholder.png'}
            alt={name}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {product.originalPrice && (
            <Badge className="absolute left-2 top-2 bg-red-500">
              -{Math.round((1 - product.price / product.originalPrice) * 100)}%
            </Badge>
          )}
        </div>
      </Link>
      
      <CardContent className="p-4">
        <Link href={`/${locale}/accounts/${product.slug}`}>
          <h3 className="line-clamp-2 font-semibold hover:text-primary">
            {name}
          </h3>
        </Link>
        
        <div className="mt-2 flex items-center gap-2">
          <span className="text-lg font-bold text-primary">
            {formatCurrency(product.price, product.currency)}
          </span>
          {product.originalPrice && (
            <span className="text-sm text-muted-foreground line-through">
              {formatCurrency(product.originalPrice, product.currency)}
            </span>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        <Button
          className="w-full"
          disabled={isOutOfStock}
          onClick={() => addItem(product)}
        >
          {isOutOfStock ? t('outOfStock') : t('addToCart')}
        </Button>
      </CardFooter>
    </Card>
  );
});
```

---

## 🔄 Data Fetching Strategy

### TanStack Query Configuration

```typescript
// lib/query-client.ts

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,      // 5 minutes
      gcTime: 1000 * 60 * 30,        // 30 minutes (previously cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
```

### Query Keys Convention

```typescript
// lib/api/query-keys.ts

export const queryKeys = {
  // Products
  products: {
    all: ['products'] as const,
    lists: () => [...queryKeys.products.all, 'list'] as const,
    list: (filters: ProductFilters) => 
      [...queryKeys.products.lists(), filters] as const,
    details: () => [...queryKeys.products.all, 'detail'] as const,
    detail: (slug: string) => 
      [...queryKeys.products.details(), slug] as const,
  },
  
  // Orders
  orders: {
    all: ['orders'] as const,
    lists: () => [...queryKeys.orders.all, 'list'] as const,
    list: (filters: OrderFilters) => 
      [...queryKeys.orders.lists(), filters] as const,
    detail: (orderNumber: string) => 
      [...queryKeys.orders.all, 'detail', orderNumber] as const,
  },
  
  // User
  user: {
    me: ['user', 'me'] as const,
    notifications: ['user', 'notifications'] as const,
  },
};
```

### Custom Hooks Pattern

```typescript
// hooks/useProducts.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import { queryKeys } from '@/lib/api/query-keys';
import type { ProductFilters } from '@/types';

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: queryKeys.products.list(filters),
    queryFn: () => productsApi.getProducts(filters),
  });
}

export function useProductDetail(slug: string) {
  return useQuery({
    queryKey: queryKeys.products.detail(slug),
    queryFn: () => productsApi.getProductBySlug(slug),
    enabled: !!slug,
  });
}
```

### Server Components Data Fetching

```tsx
// app/[locale]/accounts/page.tsx

import { getProducts } from '@/lib/api/products.api';
import { ProductGrid } from '@/components/features/product/ProductGrid';
import { ProductFilter } from '@/components/features/product/ProductFilter';

interface Props {
  params: { locale: string };
  searchParams: { [key: string]: string | undefined };
}

export default async function AccountsPage({ params, searchParams }: Props) {
  const { locale } = params;
  
  // Server-side data fetching
  const products = await getProducts({
    page: Number(searchParams.page) || 1,
    limit: 20,
    categoryId: searchParams.category,
    minPrice: searchParams.minPrice ? Number(searchParams.minPrice) : undefined,
    maxPrice: searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined,
  });

  return (
    <div className="container py-8">
      <h1 className="mb-8 text-3xl font-bold">
        {locale === 'vi' ? 'Mua Tài Khoản Game' : 'Buy Game Accounts'}
      </h1>
      
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside>
          <ProductFilter />
        </aside>
        
        <main>
          <ProductGrid 
            products={products.data} 
            locale={locale}
            meta={products.meta}
          />
        </main>
      </div>
    </div>
  );
}

// SEO Metadata
export async function generateMetadata({ params }: Props) {
  const { locale } = params;
  
  return {
    title: locale === 'vi' 
      ? 'Mua Tài Khoản Game Giá Rẻ | DailyAcc247' 
      : 'Buy Cheap Game Accounts | DailyAcc247',
    description: locale === 'vi'
      ? 'Mua bán tài khoản game uy tín, giá rẻ nhất thị trường.'
      : 'Buy and sell game accounts, best prices guaranteed.',
  };
}
```

---

## 🔍 SEO Optimization (Đa ngôn ngữ VI/EN)

### Dynamic Sitemap

```typescript
// app/sitemap.ts
import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

const BASE_URL = 'https://dailyacc247.com';

// Localized path mapping (vi: tiếng Việt paths, en: English paths)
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
  // Static pages - với path localized
  const staticPages = ['accounts', 'topup', 'skins', 'blog', 'contact'];
  
  // Homepage entries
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
  
  // Static page entries với localized paths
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
  
  // Dynamic: Products - SỬ DỤNG slugVi và slugEn riêng biệt
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: { slugVi: true, slugEn: true, updatedAt: true },
  });
  
  const productEntries: MetadataRoute.Sitemap = products.flatMap(product => [
    // Vietnamese version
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
    // English version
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
  
  // Dynamic: Blog posts - SỬ DỤNG slugVi và slugEn riêng biệt
  const posts = await prisma.blogPost.findMany({
    where: { status: 'PUBLISHED' },
    select: { slugVi: true, slugEn: true, updatedAt: true },
  });
  
  const blogEntries: MetadataRoute.Sitemap = posts.flatMap(post => [
    // Vietnamese version
    {
      url: `${BASE_URL}/vi/bai-viet/${post.slugVi}`,
      lastModified: post.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
      alternates: {
        languages: {
          vi: `${BASE_URL}/vi/bai-viet/${post.slugVi}`,
          en: `${BASE_URL}/en/blog/${post.slugEn}`,
        },
      },
    },
    // English version
    {
      url: `${BASE_URL}/en/blog/${post.slugEn}`,
      lastModified: post.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
      alternates: {
        languages: {
          vi: `${BASE_URL}/vi/bai-viet/${post.slugVi}`,
          en: `${BASE_URL}/en/blog/${post.slugEn}`,
        },
      },
    },
  ]);
  
  // Dynamic: CS2 Skins (nếu có trang detail)
  const skins = await prisma.cs2Skin.findMany({
    where: { isAvailable: true },
    select: { id: true, updatedAt: true },
  });
  
  const skinEntries = LOCALES.flatMap(locale =>
    skins.map(skin => ({
      url: `${BASE_URL}/${locale}/skins/${skin.id}`,
      lastModified: skin.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }))
  );
  
  return [...staticEntries, ...productEntries, ...blogEntries, ...skinEntries];
}
```

### robots.txt

```typescript
// app/robots.ts
import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/', '/profile/', '/orders/', '/checkout/'],
      },
    ],
    sitemap: 'https://dailyacc247.com/sitemap.xml',
  };
}
```

### hreflang Tags (Đa ngôn ngữ)

```typescript
// app/[locale]/layout.tsx
import { locales } from '@/i18n/config';

export async function generateMetadata({ params }: { params: { locale: string } }) {
  const { locale } = params;
  
  return {
    alternates: {
      canonical: `https://dailyacc247.com/${locale}`,
      languages: {
        'vi': 'https://dailyacc247.com/vi',
        'en': 'https://dailyacc247.com/en',
        'x-default': 'https://dailyacc247.com/vi', // Default language
      },
    },
  };
}

// Component cho dynamic pages (Product, Blog)
// app/[locale]/accounts/[slug]/page.tsx
export async function generateMetadata({ params }: Props) {
  const { locale, slug } = params;
  
  // Tìm product theo slug của locale hiện tại
  const product = await prisma.product.findFirst({
    where: locale === 'vi' 
      ? { slugVi: slug }
      : { slugEn: slug },
  });
  
  const title = locale === 'vi' ? product.metaTitleVi : product.metaTitleEn;
  const description = locale === 'vi' ? product.metaDescVi : product.metaDescEn;
  const name = locale === 'vi' ? product.nameVi : product.nameEn;
  
  // Lấy slug theo locale hiện tại
  const currentSlug = locale === 'vi' ? product.slugVi : product.slugEn;
  
  // URL prefix theo locale (vi: tai-khoan, en: accounts)
  const pathPrefix = locale === 'vi' ? 'tai-khoan' : 'accounts';
  
  return {
    title: title || `${name} | DailyAcc247`,
    description: description || (locale === 'vi' 
      ? `Mua ${name} giá rẻ, uy tín tại DailyAcc247`
      : `Buy ${name} cheap, trusted at DailyAcc247`),
    
    // hreflang - SỬ DỤNG ĐÚNG SLUG CHO MỖI NGÔN NGỮ
    alternates: {
      canonical: `https://dailyacc247.com/${locale}/${pathPrefix}/${currentSlug}`,
      languages: {
        // Mỗi ngôn ngữ có URL với slug riêng của nó
        'vi': `https://dailyacc247.com/vi/tai-khoan/${product.slugVi}`,
        'en': `https://dailyacc247.com/en/accounts/${product.slugEn}`,
        'x-default': `https://dailyacc247.com/vi/tai-khoan/${product.slugVi}`,
      },
    },
    
    // Open Graph
    openGraph: {
      title: title || name,
      description,
      url: `https://dailyacc247.com/${locale}/${pathPrefix}/${currentSlug}`,
      siteName: 'DailyAcc247',
      images: [
        {
          url: product.thumbnail || 'https://dailyacc247.com/og-default.jpg',
          width: 1200,
          height: 630,
          alt: name,
        },
      ],
      locale: locale === 'vi' ? 'vi_VN' : 'en_US',
      type: 'website',
    },
    
    // Twitter Card
    twitter: {
      card: 'summary_large_image',
      title: title || name,
      description,
      images: [product.thumbnail || 'https://dailyacc247.com/og-default.jpg'],
    },
  };
}
```

### Structured Data (JSON-LD)

```typescript
// components/seo/ProductJsonLd.tsx
interface ProductJsonLdProps {
  product: Product;
  locale: string;
}

export function ProductJsonLd({ product, locale }: ProductJsonLdProps) {
  const name = locale === 'vi' ? product.nameVi : product.nameEn;
  const description = locale === 'vi' ? product.descriptionVi : product.descriptionEn;
  
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    image: product.thumbnail,
    sku: product.sku,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: product.currency,
      availability: product.stockCount > 0 
        ? 'https://schema.org/InStock' 
        : 'https://schema.org/OutOfStock',
      url: `https://dailyacc247.com/${locale}/accounts/${product.slug}`,
    },
    aggregateRating: product.rating ? {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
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
interface ArticleJsonLdProps {
  post: BlogPost;
  locale: string;
}

export function ArticleJsonLd({ post, locale }: ArticleJsonLdProps) {
  const title = locale === 'vi' ? post.titleVi : post.titleEn;
  const description = locale === 'vi' ? post.excerptVi : post.excerptEn;
  
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    image: post.thumbnail,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      '@type': 'Organization',
      name: 'DailyAcc247',
      url: 'https://dailyacc247.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'DailyAcc247',
      logo: {
        '@type': 'ImageObject',
        url: 'https://dailyacc247.com/logo.png',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://dailyacc247.com/${locale}/blog/${post.slug}`,
    },
    inLanguage: locale === 'vi' ? 'vi-VN' : 'en-US',
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

// components/seo/BreadcrumbJsonLd.tsx
interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

// components/seo/OrganizationJsonLd.tsx (đặt ở root layout)
export function OrganizationJsonLd() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'DailyAcc247',
    url: 'https://dailyacc247.com',
    logo: 'https://dailyacc247.com/logo.png',
    sameAs: [
      'https://facebook.com/dailyacc247',
      'https://twitter.com/dailyacc247',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      availableLanguage: ['Vietnamese', 'English'],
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

### Usage trong Page Components

```tsx
// app/[locale]/accounts/[slug]/page.tsx
import { ProductJsonLd } from '@/components/seo/ProductJsonLd';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = params;
  const product = await getProduct(slug);
  
  const breadcrumbs = [
    { name: locale === 'vi' ? 'Trang chủ' : 'Home', url: `https://dailyacc247.com/${locale}` },
    { name: locale === 'vi' ? 'Tài khoản' : 'Accounts', url: `https://dailyacc247.com/${locale}/accounts` },
    { name: locale === 'vi' ? product.nameVi : product.nameEn, url: `https://dailyacc247.com/${locale}/accounts/${slug}` },
  ];
  
  return (
    <>
      <ProductJsonLd product={product} locale={locale} />
      <BreadcrumbJsonLd items={breadcrumbs} />
      
      <ProductDetail product={product} locale={locale} />
    </>
  );
}

// app/[locale]/blog/[slug]/page.tsx
import { ArticleJsonLd } from '@/components/seo/ArticleJsonLd';

export default async function BlogPage({ params }: Props) {
  const { locale, slug } = params;
  const post = await getBlogPost(slug);
  
  return (
    <>
      <ArticleJsonLd post={post} locale={locale} />
      <BlogContent post={post} locale={locale} />
    </>
  );
}
```

### SEO Checklist cho mỗi trang

| Trang | Title | Description | hreflang | OG | JSON-LD |
|-------|-------|-------------|----------|-----|---------|
| Homepage | ✅ | ✅ | ✅ | ✅ | Organization |
| Product List | ✅ | ✅ | ✅ | ✅ | - |
| Product Detail | ✅ Dynamic | ✅ Dynamic | ✅ | ✅ | Product |
| Blog List | ✅ | ✅ | ✅ | ✅ | - |
| Blog Article | ✅ Dynamic | ✅ Dynamic | ✅ | ✅ | Article |
| Topup Services | ✅ | ✅ | ✅ | ✅ | - |
| CS2 Skins | ✅ | ✅ | ✅ | ✅ | Product |

### Auto Redirect theo IP (Geo-based)

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import { match } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';

const locales = ['vi', 'en'];
const defaultLocale = 'vi';

// Danh sách country codes cho tiếng Việt
const VIETNAMESE_COUNTRIES = ['VN'];

function getLocaleFromRequest(request: NextRequest): string {
  // 1. Ưu tiên: Cookie đã lưu preference
  const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value;
  if (cookieLocale && locales.includes(cookieLocale)) {
    return cookieLocale;
  }
  
  // 2. Geo-based: Dựa vào IP/Country (Vercel, Cloudflare cung cấp)
  const country = request.geo?.country || request.headers.get('cf-ipcountry');
  if (country) {
    if (VIETNAMESE_COUNTRIES.includes(country)) {
      return 'vi';
    }
    return 'en'; // Mặc định English cho nước ngoài
  }
  
  // 3. Accept-Language header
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
  
  // Bỏ qua static files, api routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return;
  }
  
  // Check xem URL đã có locale chưa
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );
  
  if (pathnameHasLocale) return;
  
  // Redirect đến đúng locale
  const locale = getLocaleFromRequest(request);
  const newUrl = new URL(`/${locale}${pathname}`, request.url);
  
  const response = NextResponse.redirect(newUrl);
  
  // Lưu preference vào cookie (30 ngày)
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

### Language Switcher Component (Flag Switcher)

```typescript
// components/common/LanguageSwitcher.tsx
'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useTransition } from 'react';
import Image from 'next/image';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

interface LanguageSwitcherProps {
  currentLocale: string;
  // Slug của trang hiện tại (để chuyển sang slug ngôn ngữ khác)
  alternateSlug?: {
    vi: string;
    en: string;
  };
}

const localeConfig = {
  vi: {
    label: 'Tiếng Việt',
    flag: '/flags/vn.svg',
  },
  en: {
    label: 'English',
    flag: '/flags/us.svg',
  },
};

export function LanguageSwitcher({ currentLocale, alternateSlug }: LanguageSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const handleLocaleChange = (newLocale: string) => {
    // Lưu preference vào cookie
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=${60 * 60 * 24 * 30}`;
    
    let newPath: string;
    
    if (alternateSlug) {
      // Trang có slug riêng cho mỗi ngôn ngữ (Product, Blog)
      // VD: /vi/san-pham/acc-lmht → /en/products/lol-diamond-account
      const pathParts = pathname.split('/');
      pathParts[1] = newLocale; // Thay locale
      
      // Thay slug
      if (alternateSlug[newLocale as 'vi' | 'en']) {
        pathParts[pathParts.length - 1] = alternateSlug[newLocale as 'vi' | 'en'];
      }
      
      // Thay path prefix (san-pham → products, etc.)
      newPath = getLocalizedPath(pathParts.join('/'), newLocale);
    } else {
      // Trang tĩnh - chỉ đổi locale
      newPath = pathname.replace(`/${currentLocale}`, `/${newLocale}`);
    }
    
    startTransition(() => {
      router.push(newPath);
    });
  };

  const current = localeConfig[currentLocale as keyof typeof localeConfig];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2" disabled={isPending}>
          <Image
            src={current.flag}
            alt={current.label}
            width={20}
            height={15}
            className="rounded-sm"
          />
          <span className="hidden sm:inline">{current.label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {Object.entries(localeConfig).map(([locale, config]) => (
          <DropdownMenuItem
            key={locale}
            onClick={() => handleLocaleChange(locale)}
            className={locale === currentLocale ? 'bg-accent' : ''}
          >
            <Image
              src={config.flag}
              alt={config.label}
              width={20}
              height={15}
              className="mr-2 rounded-sm"
            />
            {config.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Helper: Chuyển đổi path prefix theo locale
function getLocalizedPath(path: string, locale: string): string {
  const pathMap: Record<string, Record<string, string>> = {
    vi: {
      'products': 'san-pham',
      'accounts': 'tai-khoan',
      'blog': 'bai-viet',
      'topup': 'nap-game',
      'skins': 'skin-cs2',
      'cart': 'gio-hang',
      'checkout': 'thanh-toan',
      'profile': 'tai-khoan-cua-toi',
      'orders': 'don-hang',
    },
    en: {
      'san-pham': 'products',
      'tai-khoan': 'accounts',
      'bai-viet': 'blog',
      'nap-game': 'topup',
      'skin-cs2': 'skins',
      'gio-hang': 'cart',
      'thanh-toan': 'checkout',
      'tai-khoan-cua-toi': 'profile',
      'don-hang': 'orders',
    },
  };
  
  let result = path;
  const map = pathMap[locale];
  
  if (map) {
    Object.entries(map).forEach(([from, to]) => {
      result = result.replace(`/${from}/`, `/${to}/`);
      result = result.replace(`/${from}`, `/${to}`);
    });
  }
  
  return result;
}
```

### Usage trong Page Components

```tsx
// app/[locale]/accounts/[slug]/page.tsx
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = params;
  
  // Tìm product theo slug của locale hiện tại
  const product = await prisma.product.findFirst({
    where: locale === 'vi' 
      ? { slugVi: slug }
      : { slugEn: slug },
  });
  
  return (
    <>
      {/* Header có Language Switcher */}
      <Header>
        <LanguageSwitcher 
          currentLocale={locale}
          alternateSlug={{
            vi: product.slugVi,  // "acc-lmht-kim-cuong"
            en: product.slugEn,  // "lol-diamond-account"
          }}
        />
      </Header>
      
      <ProductDetail product={product} locale={locale} />
    </>
  );
}

// app/[locale]/blog/[slug]/page.tsx
export default async function BlogPage({ params }: Props) {
  const { locale, slug } = params;
  
  const post = await prisma.blogPost.findFirst({
    where: locale === 'vi' 
      ? { slugVi: slug }
      : { slugEn: slug },
  });
  
  return (
    <>
      <Header>
        <LanguageSwitcher 
          currentLocale={locale}
          alternateSlug={{
            vi: post.slugVi,  // "cach-choi-cs2-hay"
            en: post.slugEn,  // "how-to-play-cs2-pro"
          }}
        />
      </Header>
      
      <BlogContent post={post} locale={locale} />
    </>
  );
}
```

### URL Structure chuẩn SEO

| Locale | URL Pattern | Ví dụ |
|--------|-------------|-------|
| VI | `/vi/tai-khoan/{slugVi}` | `/vi/tai-khoan/acc-lmht-kim-cuong` |
| EN | `/en/accounts/{slugEn}` | `/en/accounts/lol-diamond-account` |
| VI | `/vi/bai-viet/{slugVi}` | `/vi/bai-viet/cach-choi-cs2-hay` |
| EN | `/en/blog/{slugEn}` | `/en/blog/how-to-play-cs2-pro` |
| VI | `/vi/nap-game/{slugVi}` | `/vi/nap-game/nap-rp-lien-minh` |
| EN | `/en/topup/{slugEn}` | `/en/topup/lol-rp-topup` |

### SEO Flow hoàn chỉnh

```
┌─────────────────────────────────────────────────────────────────┐
│                    SEO MULTILINGUAL FLOW                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  User truy cập dailyacc247.com                                  │
│         │                                                        │
│         ▼                                                        │
│  Middleware detect IP/Country                                   │
│         │                                                        │
│    ┌────┴────┐                                                  │
│    │         │                                                   │
│    ▼         ▼                                                   │
│  IP VN    IP Nước ngoài                                         │
│    │         │                                                   │
│    ▼         ▼                                                   │
│  Redirect   Redirect                                            │
│  /vi        /en                                                 │
│                                                                  │
│  User click Language Switcher 🇺🇸                               │
│         │                                                        │
│         ▼                                                        │
│  /vi/tai-khoan/acc-lmht-kim-cuong                               │
│         │                                                        │
│         ▼                                                        │
│  /en/accounts/lol-diamond-account ← Đúng slug tiếng Anh!        │
│                                                                  │
│  Google thấy:                                                   │
│  - URL tiếng Việt với nội dung tiếng Việt ✅                    │
│  - URL tiếng Anh với nội dung tiếng Anh ✅                      │
│  - hreflang link 2 trang với nhau ✅                            │
│  → Không bị penalty duplicate content!                          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🗄 State Management

### Zustand Store Pattern

```typescript
// stores/cart.store.ts

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Product } from '@/types';

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  
  // Actions
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Computed (getter-like)
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (product) => {
        const items = get().items;
        const existingItem = items.find(i => i.product.id === product.id);
        
        if (existingItem) {
          set({
            items: items.map(i =>
              i.product.id === product.id
                ? { ...i, quantity: i.quantity + 1 }
                : i
            ),
          });
        } else {
          set({ items: [...items, { product, quantity: 1 }] });
        }
      },
      
      removeItem: (productId) => {
        set({ items: get().items.filter(i => i.product.id !== productId) });
      },
      
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set({
          items: get().items.map(i =>
            i.product.id === productId ? { ...i, quantity } : i
          ),
        });
      },
      
      clearCart: () => set({ items: [] }),
      
      getTotalItems: () => {
        return get().items.reduce((sum, i) => sum + i.quantity, 0);
      },
      
      getTotalPrice: () => {
        return get().items.reduce(
          (sum, i) => sum + Number(i.product.price) * i.quantity,
          0
        );
      },
    }),
    {
      name: 'dailyacc247-cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Hook wrapper for computed values
export function useCart() {
  const store = useCartStore();
  
  return {
    ...store,
    totalItems: store.getTotalItems(),
    totalPrice: store.getTotalPrice(),
  };
}
```

### Auth Store

```typescript
// stores/auth.store.ts

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  
  // Actions
  setAuth: (user: User, accessToken: string) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      
      setAuth: (user, accessToken) => {
        set({
          user,
          accessToken,
          isAuthenticated: true,
        });
      },
      
      updateUser: (updates) => {
        const current = get().user;
        if (current) {
          set({ user: { ...current, ...updates } });
        }
      },
      
      logout: () => {
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'dailyacc247-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist these fields
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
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
  }
}

export const db = new DailyAccDB();

// Cache TTL constant (12 hours)
export const CACHE_TTL = 12 * 60 * 60 * 1000; // 12 hours in ms
```

### Cache Strategy: Stale-While-Revalidate

```typescript
// lib/db/cache-utils.ts
import { db, CACHE_TTL } from './index';

export function isCacheStale(cachedAt: number): boolean {
  return Date.now() - cachedAt > CACHE_TTL;
}

export async function getCachedOrFetch<T>(
  tableName: keyof typeof db,
  fetchFn: () => Promise<T[]>,
  options?: { forceRefresh?: boolean }
): Promise<T[]> {
  const table = db[tableName] as any;
  
  // 1. Get cached data
  const cached = await table.toArray();
  const hasCache = cached.length > 0;
  const isStale = hasCache && isCacheStale(cached[0].cachedAt);
  
  // 2. Return cache immediately if fresh
  if (hasCache && !isStale && !options?.forceRefresh) {
    return cached;
  }
  
  // 3. Fetch fresh data
  try {
    const fresh = await fetchFn();
    
    // 4. Update cache
    await table.clear();
    await table.bulkPut(
      fresh.map((item: any) => ({ ...item, cachedAt: Date.now() }))
    );
    
    return fresh;
  } catch (error) {
    // 5. Return stale cache if fetch fails (offline)
    if (hasCache) {
      console.warn('Using stale cache due to fetch error');
      return cached;
    }
    throw error;
  }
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

// Usage in components
function ProductList() {
  const isOnline = useNetworkStatus();
  const { data: products } = useProducts(filters);
  
  return (
    <>
      {!isOnline && (
        <Alert variant="warning">
          Bạn đang offline. Dữ liệu có thể không mới nhất.
        </Alert>
      )}
      {/* Render products from cache */}
    </>
  );
}
```

### Pending Actions Queue (Cart only - NO Chat)

```typescript
// lib/db/pending-actions.ts
import { db } from './index';
import { nanoid } from 'nanoid';

// Add pending action when offline
export async function queueAction(
  type: 'ADD_TO_CART' | 'REMOVE_FROM_CART' | 'UPDATE_CART',
  payload: object
) {
  await db.pendingActions.add({
    id: nanoid(),
    type,
    payload,
    createdAt: Date.now(),
    synced: false,
  });
}

// Sync when back online
export async function syncPendingActions() {
  const pending = await db.pendingActions
    .where('synced')
    .equals(0) // false
    .toArray();

  for (const action of pending) {
    try {
      // Sync to server based on action type
      switch (action.type) {
        case 'ADD_TO_CART':
          // Cart is local-only, just mark as synced
          break;
        case 'REMOVE_FROM_CART':
          break;
        case 'UPDATE_CART':
          break;
      }
      
      await db.pendingActions.update(action.id, { synced: true });
    } catch (error) {
      console.error('Failed to sync action:', action.id);
    }
  }
  
  // Clean up old synced actions
  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
  await db.pendingActions
    .where('synced')
    .equals(1)
    .and(a => a.createdAt < oneDayAgo)
    .delete();
}

// Auto-sync on reconnect
if (typeof window !== 'undefined') {
  window.addEventListener('online', syncPendingActions);
}
```

### ⚠️ Lưu ý quan trọng

1. **Chat BẮT BUỘC online** - Không queue chat messages, hiển thị lỗi nếu offline
2. **Checkout BẮT BUỘC online** - Không cho phép thanh toán offline
3. **Giá chỉ để hiển thị** - Giá thực tế sẽ verify từ backend khi checkout

```tsx
// components/features/chat/ChatWidget.tsx
function ChatWidget() {
  const isOnline = useNetworkStatus();
  
  if (!isOnline) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <WifiOff className="mx-auto h-8 w-8 mb-2" />
        <p>Cần kết nối mạng để sử dụng chat</p>
      </div>
    );
  }
  
  return <ChatWindow />;
}
```

---

## 🌐 Internationalization (i18n)

### Configuration

```typescript
// i18n/config.ts

export const locales = ['vi', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'vi';

export const localeNames: Record<Locale, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
};
```

### Messages Structure

```json
// messages/vi.json
{
  "common": {
    "home": "Trang chủ",
    "accounts": "Mua tài khoản",
    "topup": "Nạp game",
    "skins": "Skin CS2",
    "blog": "Blog",
    "contact": "Liên hệ",
    "search": "Tìm kiếm...",
    "loading": "Đang tải...",
    "error": "Có lỗi xảy ra",
    "retry": "Thử lại"
  },
  "auth": {
    "login": "Đăng nhập",
    "register": "Đăng ký",
    "logout": "Đăng xuất",
    "email": "Email",
    "password": "Mật khẩu",
    "forgotPassword": "Quên mật khẩu?",
    "noAccount": "Chưa có tài khoản?",
    "haveAccount": "Đã có tài khoản?"
  },
  "product": {
    "addToCart": "Thêm vào giỏ",
    "buyNow": "Mua ngay",
    "outOfStock": "Hết hàng",
    "inStock": "Còn {count} sản phẩm",
    "sold": "Đã bán {count}",
    "filter": {
      "category": "Danh mục",
      "price": "Giá",
      "sort": "Sắp xếp"
    }
  },
  "cart": {
    "title": "Giỏ hàng",
    "empty": "Giỏ hàng trống",
    "total": "Tổng cộng",
    "checkout": "Thanh toán",
    "continueShopping": "Tiếp tục mua sắm"
  },
  "checkout": {
    "title": "Thanh toán",
    "paymentMethod": "Phương thức thanh toán",
    "orderSummary": "Tóm tắt đơn hàng",
    "placeOrder": "Đặt hàng"
  },
  "order": {
    "status": {
      "pending": "Chờ thanh toán",
      "paid": "Đã thanh toán",
      "processing": "Đang xử lý",
      "completed": "Hoàn thành",
      "cancelled": "Đã hủy"
    }
  },
  "topup": {
    "selectAmount": "Chọn mệnh giá",
    "accountInfo": "Thông tin tài khoản game",
    "username": "Tên đăng nhập",
    "password": "Mật khẩu",
    "server": "Máy chủ",
    "warning": "Lưu ý: Thông tin của bạn được mã hóa và bảo mật."
  },
  "skin": {
    "tradeLink": "Trade Link Steam",
    "tradeLinkHelp": "Lấy trade link tại: Steam > Inventory > Trade Offers",
    "confirmTrade": "Xác nhận mua"
  },
  "chat": {
    "title": "Hỗ trợ trực tuyến",
    "placeholder": "Nhập tin nhắn...",
    "send": "Gửi"
  }
}
```

### Usage in Components

```tsx
// Using translations in Server Components
import { getTranslations } from 'next-intl/server';

export default async function Page({ params: { locale } }) {
  const t = await getTranslations({ locale, namespace: 'common' });
  
  return <h1>{t('home')}</h1>;
}

// Using translations in Client Components
'use client';

import { useTranslations } from 'next-intl';

export function ClientComponent() {
  const t = useTranslations('product');
  
  return <button>{t('addToCart')}</button>;
}
```

---

## 📱 PWA Configuration

### Manifest

```json
// public/manifest.json

{
  "name": "DailyAcc247 - Game Account & Skin Marketplace",
  "short_name": "DailyAcc247",
  "description": "Mua bán tài khoản game, nạp game, skin CS2 uy tín",
  "start_url": "/vi",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#0f172a",
  "theme_color": "#6366f1",
  "icons": [
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ],
  "categories": ["games", "shopping"],
  "screenshots": [
    {
      "src": "/screenshots/home.png",
      "sizes": "1280x720",
      "type": "image/png",
      "form_factor": "wide"
    },
    {
      "src": "/screenshots/mobile.png",
      "sizes": "750x1334",
      "type": "image/png",
      "form_factor": "narrow"
    }
  ]
}
```

### Next.js PWA Config

```javascript
// next.config.js

const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/api\.dailyacc247\.com\/api\/v1\/.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-cache',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 60 * 60, // 1 hour
        },
      },
    },
    {
      urlPattern: /^https:\/\/cdn\.dailyacc247\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'cdn-cache',
        expiration: {
          maxEntries: 200,
          maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
        },
      },
    },
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // ... other config
};

module.exports = withPWA(nextConfig);
```

---

## 🔒 Authentication Flow

### Middleware Protection

```typescript
// middleware.ts

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from '@/i18n/config';

const protectedRoutes = ['/profile', '/orders', '/notifications'];
const adminRoutes = ['/admin'];
const authRoutes = ['/login', '/register'];

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always',
});

export default function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  // Remove locale from pathname for checking
  const pathnameWithoutLocale = pathname.replace(/^\/(vi|en)/, '');
  
  // Check if route is protected
  const isProtectedRoute = protectedRoutes.some(route => 
    pathnameWithoutLocale.startsWith(route)
  );
  const isAdminRoute = adminRoutes.some(route => 
    pathnameWithoutLocale.startsWith(route)
  );
  const isAuthRoute = authRoutes.some(route => 
    pathnameWithoutLocale.startsWith(route)
  );

  // Get token from cookie
  const token = request.cookies.get('accessToken')?.value;
  
  // Redirect logic
  if (isProtectedRoute && !token) {
    const locale = pathname.split('/')[1] || defaultLocale;
    return NextResponse.redirect(
      new URL(`/${locale}/login?redirect=${pathname}`, request.url)
    );
  }
  
  if (isAuthRoute && token) {
    const locale = pathname.split('/')[1] || defaultLocale;
    return NextResponse.redirect(new URL(`/${locale}`, request.url));
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
```

---

## 🎨 Styling Guidelines

### Tailwind CSS Config

```typescript
// tailwind.config.ts

import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
      },
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out',
        'slide-in': 'slide-in 0.3s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
```

---

## ☑️ TOS Checkbox (Bắt buộc - Anti-Dispute)

### Checkout Page - PayPal Payment

Khi user chọn thanh toán PayPal, **BẮT BUỘC** hiển thị và yêu cầu tick:

```tsx
// components/features/checkout/TOSCheckbox.tsx

interface TOSCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  locale: 'vi' | 'en';
}

export function TOSCheckbox({ checked, onChange, locale }: TOSCheckboxProps) {
  const text = {
    vi: 'Tôi đồng ý đây là sản phẩm số và không được hoàn tiền sau khi nhận.',
    en: 'I agree this is a Digital Product. No refunds after delivery.',
  };

  return (
    <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4">
      <Checkbox
        id="tos"
        checked={checked}
        onCheckedChange={onChange}
        required
      />
      <label htmlFor="tos" className="text-sm text-amber-800">
        {text[locale]}
      </label>
    </div>
  );
}
```

### Validation

```tsx
// Checkout form validation
const handlePayPalCheckout = () => {
  if (!tosAccepted) {
    toast.error(locale === 'vi' 
      ? 'Vui lòng đồng ý điều khoản trước khi thanh toán'
      : 'Please accept the terms before payment'
    );
    return;
  }
  
  // Proceed with PayPal checkout
  // Include tosAccepted: true in request
};
```

---

## 📱 Routing Table

| Route | Page | Auth | Description |
|-------|------|------|-------------|
| `/[locale]` | Homepage | No | Trang chủ |
| `/[locale]/accounts` | Product List | No | Danh sách tài khoản game |
| `/[locale]/accounts/[slug]` | Product Detail | No | Chi tiết sản phẩm |
| `/[locale]/topup` | Topup Services | No | Danh sách game có thể nạp |
| `/[locale]/topup/[slug]` | Topup Form | Yes | Form nạp tiền game |
| `/[locale]/skins` | Skin List | No | Danh sách skin CS2 |
| `/[locale]/skins/[id]` | Skin Detail | Yes* | Chi tiết + Trade form |
| `/[locale]/cart` | Cart | No | Giỏ hàng |
| `/[locale]/checkout` | Checkout | Yes | Thanh toán |
| `/[locale]/blog` | Blog List | No | Danh sách bài viết |
| `/[locale]/blog/[slug]` | Blog Article | No | Chi tiết bài viết |
| `/[locale]/login` | Login | Guest | Đăng nhập |
| `/[locale]/register` | Register | Guest | Đăng ký |
| `/[locale]/profile` | Profile | Yes | Thông tin cá nhân |
| `/[locale]/orders` | Orders | Yes | Lịch sử đơn hàng |
| `/[locale]/orders/[orderNumber]` | Order Detail | Yes | Chi tiết đơn hàng |
| `/[locale]/topup-history` | Topup History | Yes | Lịch sử nạp game |
| `/[locale]/notifications` | Notifications | Yes | Thông báo |
| `/[locale]/admin/*` | Admin Panel | Admin | Quản trị |

---

*Document version: 1.0*
*Last updated: 2026-01-22*
