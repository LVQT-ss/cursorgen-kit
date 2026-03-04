export interface User {
    id: string;
    email: string;
    fullName: string;
    role: 'USER' | 'ADMIN' | 'STAFF' | 'SUPER_ADMIN';
    phone?: string;
    walletBalance?: number;
    permissions?: string[];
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
    titleVi: string;
    titleEn: string;
    message: string;
    messageVi: string;
    messageEn: string;
    isRead: boolean;
    type: string;
    data?: any;
    createdAt: string;
}

export interface Product {
    id: string;
    sku: string;
    slug: string;
    name: string;
    nameVi?: string;
    nameEn?: string;
    description: string;
    descriptionVi?: string;
    descriptionEn?: string;
    price: number;
    originalPrice?: number;
    thumbnail: string;
    images: string[];
    image?: string;
    status: 'ACTIVE' | 'SOLD' | 'INACTIVE';
    categoryId: string;
    type?: string;
    category?: Category;
    attributes?: Record<string, any>;
    gameInfo?: {
        steamAppId?: number;
        developers?: string[];
        publishers?: string[];
        genres?: string[];
        categories?: string[];
        tags?: string[];
        releaseDate?: string;
        estimatedOwners?: string;
        metacritic?: number;
        metacriticScore?: number;
        positiveReviews?: number;
        negativeReviews?: number;
        platforms?: {
            windows?: boolean;
            mac?: boolean;
            linux?: boolean;
        };
        requiredAge?: number;
        dlcCount?: number;
        recommendations?: number;
        peakCCU?: number;
        priceUsd?: number;
        source?: string;
        // TIER 2: SEO-boosting fields
        aboutGame?: string;
        aboutGameVi?: string;
        languages?: string;
        isFree?: boolean;
        steamUrl?: string;
        lastSynced?: string;
        // System Requirements (HTML strings from Steam API)
        pcRequirements?: { minimum?: string; recommended?: string };
        macRequirements?: { minimum?: string; recommended?: string };
        linuxRequirements?: { minimum?: string; recommended?: string };
    };
    stockCount?: number;
    createdAt: string;
    relatedProducts?: Product[];
    siblingVariants?: Product[];
    // Plan fields
    planType?: string;
    planNameVi?: string;
    planNameEn?: string;
    planPrice?: number;
    parentProductId?: string;
    children?: Product[];
    // Stats
    likeCount?: number;
    viewCount?: number;
    soldCount?: number;
    averageRating?: number;
    totalRatings?: number;
    _count?: {
        plans?: number; // children
        accounts?: number;
        orderItems?: number; // orders
        children?: number; // raw prisma match
        comments?: number; // approved comments
    }
}

export interface ProductPlan {
    id: string;
    planType: string;
    planNameVi: string;
    planNameEn: string;
    planPrice: number;
    price: number;
    stockCount: number;
    soldCount: number;
}

export interface Category {
    id: string;
    name: string;
    slug: string;
    nameVi: string;
    nameEn: string;
    slugVi: string;
    slugEn: string;
    image?: string;
    parentId?: string | null;
    sortOrder?: number;
    isActive?: boolean;
    domainTypeId?: string;
    domainType?: {
        id: string;
        code: string;
        slugVi: string;
        slugEn: string;
        nameVi: string;
        nameEn: string;
    };
    children?: Category[];
    _count?: {
        products?: number;
        services?: number;
        skins?: number;
    };
}

export interface ProductFilters {
    page?: number;
    limit?: number;
    categoryId?: string;
    categoryIds?: string[]; // multi-select genres/sub-categories
    domainTypeCode?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    sort?: 'newest' | 'oldest' | 'price-asc' | 'price-desc' | 'rating';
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
    subtotal?: number;
    discount?: number;
    status: 'PENDING' | 'PAID' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED';
    createdAt: string;
    items: OrderItem[];
    payments?: Payment[];
    refundReports?: { id: string; status: string }[];
    note?: string;
    userId?: string;
}

export interface OrderItem {
    id: string;
    productId: string;
    productName: string;
    productSku: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    price: number; // Alias for compatibility
    deliveredData?: Array<{
        username: string;
        password: string;
        extraInfo?: string;
    }>;
    account?: {
        username: string;
        password: string;
        extraInfo?: string;
    };
}

export interface Payment {
    id: string;
    method: string;
    amount: number;
    status: string;
    transactionId?: string;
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
    inputType: 'CREDENTIALS' | 'LINK_ONLY' | 'UID_ONLY' | 'OTHER';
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
    updatedAt: string;
    category?: BlogCategory;
    author?: { fullName: string };
}

// --- NEW INTERFACES FOR PHASE 6 ---

export interface TopupRequest {
    id: string;
    requestNumber: string;
    userId: string;
    serviceId: string;
    // Extended fields
    gameUsername?: string;
    gamePassword?: string;
    facebookLink?: string;
    userNote?: string;
    targetUid?: string;
    gameServer?: string;

    topupAmount: number;
    price: number;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
    createdAt: string;
    service?: TopupService;
    user?: User; // For Admin view
}

export interface TopupCredentials {
    username: string; // Decrypted
    password?: string; // Decrypted
}

export interface SkinTradeRequest {
    id: string;
    requestNumber: string;
    userId: string;
    skinId: string;
    price: number;
    status: 'PENDING' | 'PAID' | 'WAITING_TRADE' | 'COMPLETED' | 'CANCELLED';
    steamTradeLink?: string; // Encrypted in DB, but might not be returned openly
    createdAt: string;
    skin?: Skin;
    user?: User;
}

export interface LeaderboardEntry {
    userId: string;
    walletBalance?: number;
    totalOrders?: number;
    totalSpent?: number;
    // Computed ranks
    walletRank?: number;
    spendingRank?: number;
    purchaseRank?: number;
    user: {
        fullName: string;
        avatar?: string;
    };
}

export interface UserRank {
    walletRank: number | null;
    spendingRank: number | null;
    purchaseRank: number | null;
}

export interface WithdrawRequest {
    id: string;
    requestNumber: string;
    amount: number;
    bankName: string;
    bankAccount: string;
    bankHolder: string;
    status: 'PENDING' | 'APPROVED' | 'COMPLETED' | 'REJECTED';
    adminNote?: string;
    createdAt: string;
    user?: User;
}

export interface Conversation {
    id: string;
    status: 'OPEN' | 'CLOSED';
    unreadCount: number;
    lastMessageAt: string;
    user?: User;
}

export interface Message {
    id: string;
    content: string;
    senderType: 'USER' | 'ADMIN' | 'SYSTEM';
    createdAt: string;
    isRead: boolean;
}

// ============================================
// PRODUCT REACTIONS (LIKES & COMMENTS)
// ============================================

export interface ProductLikeInfo {
    likeCount: number;
    userHasLiked: boolean;
    canReview: boolean;
    hasReviewed: boolean;
}

export interface ProductComment {
    id: string;
    userId: string;
    productId: string;
    content: string;
    rating?: number; // 1-5 stars
    isApproved: boolean;
    parentId?: string;
    createdAt: string;
    updatedAt: string;
    user: {
        id: string;
        fullName: string;
        avatar?: string;
    };
    replies?: ProductComment[];
}

export interface ProductCommentStats {
    averageRating: number;
    totalRatings: number;
}

export interface ProductCommentsResponse {
    items: ProductComment[];
    stats: ProductCommentStats;
    pagination: PaginationMeta;
}
