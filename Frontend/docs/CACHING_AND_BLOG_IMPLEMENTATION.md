# Caching & Blog Implementation (2026-01-25)

## 1. Hybrid Sync Architecture (Offline-First + SSR)

We have evolved from simple caching to a **"Sync Everything" Architecture**. This ensures the best of both worlds: **SEO (Server)** and **Instant Performance (Client)**.

### 1.1 The "Sync Manager" (The Warehouse Keeper)
Instead of fetching small pieces of data repeatedly, we sync the entire product catalog to the user's device.
-   **Role**: A background service (`SyncManager.ts`) that runs on the client.
-   **Trigger**: On App Mount, it asks the server: *"What is the latest version timestamp?"*
-   **Action**:
    -   If Server Version > Local Version: **Download FULL DUMP** (Products, Skins, Topup, Blogs).
    -   If Local DB is Empty: **Force Sync**.
-   **Result**: The user always has a complete, up-to-date database inside their browser.

### 1.2 The "Server Bypass" (Vital for Next.js SSR)
Next.js Server Components run on Node.js and **checking IndexedDB** causes a crash (`IDBDatabase is not defined`).
We implemented a Smart Bypass in `cache-utils.ts` and `query-cache.ts`:

```typescript
// Shared Data Fetching Logic
export async function getCachedOrFetch(key, fetchFn) {
    // 1. Server Side Check
    if (typeof window === 'undefined' || !db) {
        return fetchFn(); // DIRECT API CALL (No Cache)
    }

    // 2. Client Side: Check IndexedDB
    const data = await db.table.get(key);
    if (data) return data; // 0ms Latency

    // 3. Client Fallback
    return fetchFn(); // Fetch & Save to DB
}
```

### 1.3 The Complete Data Function
1.  **First Visit (SSR)**:
    -   User requests `dailyacc247.com`.
    -   **Server** calls Backend API directly.
    -   **Server** renders full HTML (Good for SEO).
    -   **User** sees the page immediately.

2.  **Background Sync**:
    -   Browser executes JavaScript.
    -   `SyncManager` detects data is old (or empty).
    -   `SyncManager` downloads the latest catalog and populates **IndexedDB**.

3.  **Navigation (Client-Side)**:
    -   User clicks "Topup Services".
    -   App queries **IndexedDB** instead of API.
    -   Page loads **instantly** (Local Disk Speed).

4.  **Live Updates**:
    -   Admin updates a price.
    -   Client detects `serverVersion` changed.
    -   Client auto-syncs the new price.

---

## 2. Blog Module Implementation

A complete Blog system was built from scratch.

### 2.1 Backend (`src/modules/blog`)
-   **Database**: `BlogCategory` and `BlogPost` tables (Prisma).
-   **API**:
    -   `GET /blog/posts`: List posts (Paginated, Filterable).
    -   `GET /blog/posts/:slug`: Get details.
    -   `GET /blog/categories`: Get categories.
-   **Seeding**: Added sample data (News, Guides, Welcome Post).

### 2.2 Frontend (`src/app/[locale]/(main)/blog`)
-   **List Page**: `/blog`
    -   Server Component: Fetches initial data (ISR).
    -   Client Component: Hydrates and handles interactivity.
-   **Detail Page**: `/blog/[slug]`
    -   Server Component: Fetches post data (ISR) + Generates SEO Metadata.
    -   Client Component: Renders HTML content safely.

### 2.3 Integration
-   **API Client**: `src/lib/api/blog.api.ts` connected to Backend + Dexie Cache.
-   **Types**: Added `BlogPost` and `BlogCategory` interfaces to `src/types/index.ts`.

---

## 3. Data Updates (Seeding)
Added the following services to `TopupPage`:
-   **FC Mobile (FIFA)**
-   **Steam Wallet**
-   **PUBG Mobile**
