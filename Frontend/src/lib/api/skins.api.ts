import { apiClient } from './client';

// --- Types ---

export interface GroupedSkin {
    weapon: string;
    skinType: string;
    rarity: string;
    rarityColor: string | null;
    minPrice: number;
    maxPrice: number;
    variantCount: number;
    availableCount: number;
    hasStatTrak: boolean;
    image: string | null;
}

export interface SkinVariant {
    id: string;
    name: string;
    marketHashName: string;
    weapon: string;
    skinType: string;
    exterior: string;
    rarity: string;
    rarityColor: string | null;
    statTrak: boolean;
    float: number | null;
    price: number;
    marketPriceVnd: number | null;
    image: string | null;
    inspectLink: string | null;
    description: string | null;
    collection: string | null;
    isAvailable: boolean;
}

export interface SkinSearchResult {
    id: string;
    name: string;
    weapon: string;
    skinType: string;
    exterior: string;
    rarity: string;
    rarityColor: string | null;
    statTrak: boolean;
    price: number;
    marketPriceVnd: number | null;
    image: string | null;
    isAvailable: boolean;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface SkinFilters {
    weapons: string[];
    rarities: string[];
    exteriors: string[];
}

export interface SkinsVersion {
    version: string;
    totalGroups: number;
    updatedAt: string;
}

export interface OrderPricingOption {
    exterior: string;
    statTrak: boolean;
    marketPriceVnd: number;
    marketPriceUsd: number | null;
    sellingPrice: number;
    availableCount: number;
    inStock: boolean;
    image: string | null;
}

export interface OrderPricingResponse {
    weapon: string;
    skinType: string;
    rarity: string;
    rarityColor: string | null;
    collection: string | null;
    description: string | null;
    image: string | null;
    markupPercent: number;
    options: OrderPricingOption[];
    updatedAt: string;
}

export interface CreateSkinOrderData {
    weapon: string;
    skinType: string;
    exterior: string;
    statTrak?: boolean;
    steamTradeLink: string;
}

// --- API Client ---

export const skinsApi = {
    /**
     * Get grouped skins for Steam-like browse page
     */
    async getGrouped(params?: {
        weapon?: string;
        rarity?: string;
        search?: string;
        page?: number;
        limit?: number;
    }): Promise<PaginatedResponse<GroupedSkin>> {
        const res = await apiClient.get<any, { data: PaginatedResponse<GroupedSkin> }>('/skins/grouped', { params });
        return res.data;
    },

    /**
     * Get all variants of a specific skin pattern
     */
    async getVariants(params: {
        weapon: string;
        skinType: string;
        exterior?: string;
        statTrak?: boolean;
        page?: number;
        limit?: number;
    }): Promise<PaginatedResponse<SkinVariant>> {
        const res = await apiClient.get<any, { data: PaginatedResponse<SkinVariant> }>('/skins/variants', { params });
        return res.data;
    },

    /**
     * Search skins with server-side pagination
     */
    async search(params?: {
        q?: string;
        weapon?: string;
        rarity?: string;
        exterior?: string;
        statTrak?: boolean;
        minPrice?: number;
        maxPrice?: number;
        page?: number;
        limit?: number;
    }): Promise<PaginatedResponse<SkinSearchResult>> {
        const res = await apiClient.get<any, { data: PaginatedResponse<SkinSearchResult> }>('/skins/search', { params });
        return res.data;
    },

    /**
     * Get filter options (weapons, rarities, exteriors)
     */
    async getFilters(): Promise<SkinFilters> {
        const res = await apiClient.get<any, { data: SkinFilters }>('/skins/filters');
        return res.data;
    },

    /**
     * Create trade request
     */
    async createTrade(data: { skinId: string; steamTradeLink: string }) {
        return apiClient.post('/skins', data);
    },

    /**
     * Get data version for cache validation (lightweight)
     */
    async getVersion(): Promise<SkinsVersion> {
        const res = await apiClient.get<any, { data: SkinsVersion }>('/skins/version');
        return res.data;
    },

    /**
     * Get ALL grouped skins for Dexie cache preload
     */
    async getAllGrouped(): Promise<GroupedSkin[]> {
        const res = await apiClient.get<any, { data: GroupedSkin[] }>('/skins/grouped/all');
        return res.data;
    },

    /**
     * Get order pricing for all exterior+statTrak combos of a skin pattern
     */
    async getOrderPricing(weapon: string, skinType: string): Promise<OrderPricingResponse> {
        const res = await apiClient.get<any, { data: OrderPricingResponse }>('/skins/order-pricing', {
            params: { weapon, skinType },
        });
        return res.data;
    },

    /**
     * Get available skins for a specific combo
     */
    async getAvailableForCombo(params: {
        weapon: string;
        skinType: string;
        exterior: string;
        statTrak: boolean;
        page?: number;
        limit?: number;
    }) {
        const res = await apiClient.get<any>('/skins/order-available', { params });
        return res.data;
    },

    /**
     * Create a skin order (combo-based)
     */
    async createSkinOrder(data: CreateSkinOrderData) {
        const res = await apiClient.post<any>('/skins/order', data);
        return res.data;
    },
};
