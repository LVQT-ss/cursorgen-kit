# PWA Setup - Frontend

> Progressive Web App configuration cho DailyAcc247.

---

## 📱 PWA Features

- ✅ Installable trên mobile/desktop
- ✅ Offline mode với cached data
- ✅ Push notifications (future)
- ✅ App-like experience

---

## 🔧 Setup với next-pwa

### Installation

```bash
npm install next-pwa
```

### next.config.js

```javascript
const withPWA = require('next-pwa')({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,
  runtimeCaching: [
    // Cache API responses
    {
      urlPattern: /^https:\/\/api\.dailyacc247\.com\/api\/v1\/.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-cache',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 60 * 60 * 12, // 12 hours
        },
        networkTimeoutSeconds: 10,
      },
    },
    // Cache images
    {
      urlPattern: /^https:\/\/cdn\.dailyacc247\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'image-cache',
        expiration: {
          maxEntries: 200,
          maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
        },
      },
    },
    // Cache static assets
    {
      urlPattern: /\.(?:js|css|woff2?)$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-cache',
      },
    },
  ],
});

module.exports = withPWA({
  // Next.js config
});
```

---

## 📄 manifest.json

```json
{
  "name": "DailyAcc247 - Game Account & Skin Marketplace",
  "short_name": "DailyAcc247",
  "description": "Mua bán tài khoản game, nạp tiền game, skin CS2 uy tín",
  "start_url": "/",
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
      "type": "image/png"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ],
  "categories": ["shopping", "games"],
  "lang": "vi",
  "dir": "ltr"
}
```

---

## 🗄 Offline Mode với Dexie.js

### Dexie Schema

```typescript
// lib/db/index.ts
import Dexie, { Table } from 'dexie';

interface CachedProduct {
  id: string;
  slugVi: string;
  slugEn: string;
  nameVi: string;
  nameEn: string;
  price: number;
  thumbnail: string;
  categoryId: string;
  cachedAt: number;
}

interface CachedCategory {
  id: string;
  slugVi: string;
  slugEn: string;
  nameVi: string;
  nameEn: string;
  image: string;
  cachedAt: number;
}

interface PendingAction {
  id: string;
  type: 'ADD_TO_CART' | 'SEND_MESSAGE';
  payload: any;
  synced: boolean;
  createdAt: number;
}

class DailyAccDB extends Dexie {
  products!: Table<CachedProduct>;
  categories!: Table<CachedCategory>;
  skins!: Table<any>;
  topupServices!: Table<any>;
  blogPosts!: Table<any>;
  chatMessages!: Table<any>;
  pendingActions!: Table<PendingAction>;

  constructor() {
    super('DailyAcc247DB');
    
    this.version(1).stores({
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
```

### Cache Strategy: Stale-While-Revalidate

```typescript
// hooks/useCachedProducts.ts
import { useQuery } from '@tanstack/react-query';
import { db } from '@/lib/db';
import { productsApi } from '@/lib/api/products.api';

const CACHE_TTL = 12 * 60 * 60 * 1000; // 12 hours

export function useCachedProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: async () => {
      // 1. Kiểm tra cache
      const cached = await db.products
        .where('categoryId')
        .equals(filters.categoryId || '')
        .toArray();
      
      const now = Date.now();
      const isStale = cached.length === 0 || 
        cached.some(p => now - p.cachedAt > CACHE_TTL);
      
      // 2. Nếu còn fresh, trả về cache
      if (!isStale && cached.length > 0) {
        return cached;
      }
      
      // 3. Fetch từ API
      try {
        const fresh = await productsApi.getProducts(filters);
        
        // 4. Cập nhật cache
        await db.products.bulkPut(
          fresh.map(p => ({ ...p, cachedAt: now }))
        );
        
        return fresh;
      } catch (error) {
        // 5. Nếu offline, trả về cache cũ
        if (cached.length > 0) {
          return cached;
        }
        throw error;
      }
    },
  });
}
```

---

## 🔔 Install Prompt Component

```tsx
// components/common/PWAPrompt.tsx
'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, Download } from 'lucide-react';

export function PWAPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setShowPrompt(false);
    }
    setDeferredPrompt(null);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-80">
      <div className="bg-card border rounded-lg shadow-lg p-4">
        <button
          onClick={() => setShowPrompt(false)}
          className="absolute top-2 right-2"
        >
          <X className="h-4 w-4" />
        </button>
        
        <div className="flex items-center gap-3 mb-3">
          <Download className="h-8 w-8 text-primary" />
          <div>
            <h3 className="font-semibold">Cài đặt DailyAcc247</h3>
            <p className="text-sm text-muted-foreground">
              Truy cập nhanh hơn từ màn hình chính
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPrompt(false)}
          >
            Để sau
          </Button>
          <Button size="sm" onClick={handleInstall}>
            Cài đặt
          </Button>
        </div>
      </div>
    </div>
  );
}
```

---

## 📴 Offline Indicator

```tsx
// components/common/OfflineIndicator.tsx
'use client';

import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-yellow-950 py-2 px-4 text-center text-sm">
      <WifiOff className="inline h-4 w-4 mr-2" />
      Bạn đang offline. Một số tính năng có thể không khả dụng.
    </div>
  );
}
```

---

## 📋 Offline Support Matrix

| Feature | Offline Support | Notes |
|---------|-----------------|-------|
| Xem sản phẩm | ✅ Có | Từ cache |
| Xem danh mục | ✅ Có | Từ cache |
| Xem blog | ✅ Có | Từ cache |
| Thêm giỏ hàng | ✅ Có | Queue lên sync |
| Checkout | ❌ Không | Cần kết nối |
| Chat | ❌ Không | Real-time required |
| Login/Register | ❌ Không | Cần xác thực |

---

## 🖼 Icon Generation

Tạo icons cho các kích thước:

```bash
# Sử dụng sharp hoặc tool online
# Sizes cần: 72, 96, 128, 144, 152, 192, 384, 512

# Đặt vào: public/icons/
```

---

*Last updated: 2026-01-23*
