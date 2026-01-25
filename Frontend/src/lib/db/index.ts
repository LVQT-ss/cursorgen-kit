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
    name: string;
    price: number;
    originalPrice?: number;
    thumbnail?: string;
    categoryId: string;
    stockCount: number;
    cachedAt: number;
}

export interface CachedSkin {
    id: string;
    name: string;
    weapon: string;
    skinType: string;
    price: number;
    image?: string;
    isAvailable: boolean;
    cachedAt: number;
}

export interface CachedTopupService {
    id: string;
    slug: string;
    name: string;
    gameCode: string;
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

// --- Database Class ---

class DailyAccDB extends Dexie {
    categories!: Table<CachedCategory>;
    products!: Table<CachedProduct>;
    skins!: Table<CachedSkin>;
    topupServices!: Table<CachedTopupService>;
    blogPosts!: Table<CachedBlogPost>;

    constructor() {
        super('DailyAcc247DB');

        this.version(1).stores({
            categories: 'id, slug, parentId, cachedAt',
            products: 'id, slug, sku, categoryId, price, cachedAt',
            skins: 'id, weapon, skinType, price, isAvailable, cachedAt',
            topupServices: 'id, slug, gameCode, cachedAt',
            blogPosts: 'id, slug, categoryId, publishedAt, cachedAt'
        });
    }
}

export const db = new DailyAccDB();

// --- Configuration ---
export const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 Hours
