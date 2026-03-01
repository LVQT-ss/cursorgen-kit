import Dexie, { Table } from 'dexie';

// --- Interfaces matching Backend ---

export interface CachedCategory {
    id: string;
    slug: string; // Use generic slug, map from slugVi/En at save time
    name: string;
    image?: string;
    parentId?: string;
    cachedAt: number;
}

export interface CachedProduct {
    id: string;
    sku: string;
    slug: string;
    slugVi?: string;
    slugEn?: string;
    name: string;
    nameVi?: string;
    nameEn?: string;
    description?: string;
    descriptionVi?: string;
    descriptionEn?: string;
    price: number;
    originalPrice?: number;
    thumbnail?: string;
    images?: string[];
    image?: string;
    status?: 'ACTIVE' | 'SOLD' | 'INACTIVE';
    categoryId: string;
    stockCount: number;
    createdAt?: string;
    cachedAt: number;
    parentProductId?: string;
    // Stats fields (synced via spread operator from backend dump)
    soldCount?: number;
    viewCount?: number;
    likeCount?: number;
    averageRating?: number;
    totalRatings?: number;
    // Plan/children fields
    children?: any[];
    _count?: Record<string, number>;
    // Embedded category with domain info (from backend include)
    category?: {
        id: string;
        slugVi?: string;
        slugEn?: string;
        domainTypeId?: string;
        domainType?: {
            id: string;
            code: string;
            slugVi?: string;
            slugEn?: string;
            nameVi?: string;
            nameEn?: string;
        };
    };
}

export interface CachedSkin {
    id: string;
    name: string;
    weapon: string;
    skinType: string;
    price: number;
    image?: string;
    isAvailable: boolean;
    rarity: string;
    wear: string;
    float: number;
    stickers?: string[];
    cachedAt: number;
}

export interface CachedTopupService {
    id: string;
    slugVi: string;
    slugEn: string;
    nameVi: string;
    nameEn: string;
    gameCode: string;
    image?: string;
    inputType: 'CREDENTIALS' | 'LINK_ONLY' | 'UID_ONLY' | 'OTHER';
    pricingOptions: any[]; // Store JSON as object
    cachedAt: number;
}

export interface CachedBlogPost {
    id: string;
    slug: string;
    title: string;
    thumbnail?: string;
    categoryId: string;
    publishedAt: string;
    cachedAt: number;
}

export interface CachedLeaderboard {
    type: string;
    data: any;
    cachedAt: number;
}

// --- Database Class ---

class DailyAccDB extends Dexie {
    categories!: Table<CachedCategory>;
    products!: Table<CachedProduct>;
    skins!: Table<CachedSkin>;
    topupServices!: Table<CachedTopupService>;
    blogPosts!: Table<CachedBlogPost>;
    leaderboard!: Table<CachedLeaderboard>;
    response_cache!: Table<ResponseCache>;

    constructor() {
        super('DailyAcc247DB');

        this.version(1).stores({
            categories: 'id, slug, parentId, cachedAt',
            products: 'id, slug, sku, categoryId, price, cachedAt',
            skins: 'id, weapon, skinType, price, isAvailable, cachedAt',
            topupServices: 'id, slug, gameCode, cachedAt',
            blogPosts: 'id, slug, categoryId, publishedAt, cachedAt'
        });

        this.version(2).stores({
            categories: 'id, slug, parentId, cachedAt',
            products: 'id, slug, sku, categoryId, price, cachedAt',
            skins: 'id, weapon, skinType, price, isAvailable, cachedAt',
            topupServices: 'id, slug, gameCode, cachedAt',
            blogPosts: 'id, slug, categoryId, publishedAt, cachedAt'
        }).upgrade(tx => {
            return tx.table('products').clear();
        });

        this.version(3).stores({
            response_cache: 'key, cachedAt' // Simple Key-Value store
        });

        this.version(4).stores({
            leaderboard: 'type, cachedAt'
        });
    }
}

export interface ResponseCache {
    key: string;
    data: any;
    cachedAt: number;
}

// Safe DB Access
let dbInstance: DailyAccDB | null = null;

if (typeof window !== 'undefined') {
    dbInstance = new DailyAccDB();
}

export const db = dbInstance as DailyAccDB;

// --- Configuration ---
export const CACHE_TTL = 5 * 60 * 1000; // 5 minutes (small server, avoid stale data)
