export interface User {
    id: string;
    email: string;
    fullName: string;
    role: 'USER' | 'ADMIN' | 'STAFF' | 'SUPER_ADMIN';
    phone?: string;
    walletBalance?: number;
    createdAt: string;
}

export interface Tokens {
    accessToken: string;
    refreshToken: string;
}

export interface Wallet {
    balance: number;
    withdrawableAmount: number;
    currency: string;
}

export interface Notification {
    id: string;
    title: string;
    message: string;
    isRead: boolean;
    type: string;
    createdAt: string;
}

export interface Product {
    id: string;
    sku: string;
    slug: string;
    name: string;
    description: string;
    price: number;
    originalPrice?: number;
    thumbnail: string;
    images: string[];
    status: 'ACTIVE' | 'SOLD' | 'INACTIVE';
    categoryId: string;
    type?: string;
    category?: Category;
    attributes?: Record<string, any>;
    createdAt: string;
}

export interface Category {
    id: string;
    name: string;
    slug: string;
    icon?: string;
}

export interface ProductFilters {
    page?: number;
    limit?: number;
    categoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    sort?: string;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface Order {
    id: string;
    orderNumber: string; // Was code
    total: number; // Was totalAmount
    status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
    createdAt: string;
    items: OrderItem[];
}

export interface OrderItem {
    id: string;
    productName: string;
    price: number;
}

export interface Transaction {
    id: string;
    amount: number;
    type: 'DEPOSIT' | 'WITHDRAW' | 'PURCHASE' | 'REFUND';
    status: 'PENDING' | 'SUCCESS' | 'FAILED';
    createdAt: string;
    description: string;
}

export interface TopupService {
    id: string;
    name?: string; // Optional (legacy/mock)
    slug?: string; // Optional (legacy/mock)
    nameVi: string;
    nameEn: string;
    slugVi: string;
    slugEn: string;
    image?: string; // Was icon
    pricingOptions: TopupPackage[]; // Was packages
}

export interface TopupPackage {
    id: string;
    name: string;
    price: number;
    bonus?: string;
}

export interface Skin {
    id: string;
    name: string;
    weapon: string;
    rarity: 'Consumer' | 'Industrial' | 'Mil-Spec' | 'Restricted' | 'Classified' | 'Covert' | 'Contraband';
    wear: 'Factory New' | 'Minimal Wear' | 'Field-Tested' | 'Well-Worn' | 'Battle-Scarred';
    float: number;
    price: number;
    image: string;
    stickers?: string[];
}

export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message: string;
    meta?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export interface ApiErrorResponse {
    success: false;
    data: null;
    message: string;
    errorCode: string;
    errors?: {
        field: string;
        message: string;
    }[];
}
export interface BlogCategory {
    id: string;
    slugVi: string;
    slugEn: string;
    nameVi: string;
    nameEn: string;
    isActive: boolean;
    sortOrder: number;
}

export interface BlogPost {
    id: string;
    slugVi: string;
    slugEn: string;
    categoryId: string;
    authorId: string;
    titleVi: string;
    titleEn: string;
    excerptVi?: string;
    excerptEn?: string;
    contentVi: string;
    contentEn: string;
    thumbnail?: string;
    images?: string[];
    metaTitleVi?: string;
    metaTitleEn?: string;
    metaDescVi?: string;
    metaDescEn?: string;
    status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    publishedAt?: string;
    viewCount: number;
    createdAt: string;
    category?: BlogCategory;
    author?: { fullName: string }; // Partial user
}
