# Caching & Blog Implementation (2026-01-25)

## 1. Caching System Architecture

We have implemented a **hybrid caching strategy** to ensure high performance (SEO) and offline capability.

### 1.1 Layer 1: ISR (Incremental Static Regeneration)
-   **Purpose**: Server-side caching for SEO and fast initial load (TTFB).
-   **Mechanism**: Next.js renders the page on the server and caches the HTML.
-   **Configuration**:
    -   `revalidate = 86400` (24 hours): Products, Topup, Skins.
    -   `revalidate = 604800` (1 week): Blog Pages.

### 1.2 Layer 2: IndexedDB (Client Persistence)
-   **Purpose**: Offline support and instant navigation for returning users.
-   **Mechanism**: Wraps API calls to check `Dexie` (IndexedDB) before fetching from network.
-   **Library**: `dexie` + Custom Wrappers (`getCachedOrFetch`, `getCachedQuery`).

### 1.3 Caching Flow
1.  **Request**: Component requests data (e.g., `servicesApi.getTopupServices()`).
2.  **Check DB**: `getCachedOrFetch` checks Dexie table `topupServices`.
3.  **Hit**: If data exists and is fresh (< 24h), return immediately (0ms).
4.  **Miss/Stale**: Fetch from API -> Update Dexie -> Return data.
5.  **Fallback**: If API fails (offline) and stale data exists, return stale data.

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
