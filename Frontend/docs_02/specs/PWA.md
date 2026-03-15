# PWA Status - Frontend

> PWA was planned but is **not currently implemented**. This document describes the actual state.

---

## 📱 Current Status

- ❌ `next-pwa` is **NOT installed** (not in package.json)
- ❌ No `manifest.json` in `public/`
- ❌ No service worker (`sw.js`) configured
- ❌ No `PWAPrompt` component exists
- ❌ No `OfflineIndicator` component exists
- ❌ App is **not installable** as a PWA

---

## ✅ What IS Implemented: Offline Data Caching (Dexie.js)

While PWA features are not implemented, the app does use **Dexie.js (IndexedDB)** for client-side data caching, which provides some offline resilience.

### Dexie Database (`lib/db/index.ts`)

```typescript
class DailyAccDB extends Dexie {
  categories!: Table<CachedCategory>;
  products!: Table<CachedProduct>;
  skins!: Table<CachedSkin>;
  topupServices!: Table<CachedTopupService>;
  blogPosts!: Table<CachedBlogPost>;
  leaderboard!: Table<CachedLeaderboard>;
  response_cache!: Table<ResponseCache>;
}

export const db = new DailyAccDB();
export const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
```

### Cache Utilities

| File | Purpose |
|------|---------|
| `lib/db/query-cache.ts` | `getCachedQuery()` — Key-value response cache with version-based invalidation |
| `lib/db/cache-utils.ts` | `getCachedOrFetch()` — Table-level cache with stale-while-revalidate |
| `lib/api/sync.api.ts` | `getVersions()` — Server version check for smart cache invalidation |

### Offline Behavior

When the network is unavailable:
- Cached product/category/blog data is served from IndexedDB
- New data cannot be fetched until connectivity returns
- Actions requiring API calls (checkout, login, chat) will fail gracefully

### Offline Support Matrix

| Feature | Offline Support | Notes |
|---------|-----------------|-------|
| Xem sản phẩm | ✅ Có | Từ Dexie cache |
| Xem danh mục | ✅ Có | Từ Dexie cache |
| Xem blog | ✅ Có | Từ Dexie cache |
| Giỏ hàng | ✅ Có | Zustand + LocalStorage |
| Checkout | ❌ Không | Cần kết nối API |
| Chat | ❌ Không | Real-time required |
| Login/Register | ❌ Không | Cần xác thực |

---

## 🔮 Future PWA Implementation (If Needed)

If PWA is implemented in the future, it would involve:
1. Installing `next-pwa` package
2. Adding `manifest.json` to `public/`
3. Configuring service worker in `next.config.js`
4. Adding install prompt and offline indicator components
5. Generating PWA icons in required sizes

---

*Last updated: 2026-03-15*
