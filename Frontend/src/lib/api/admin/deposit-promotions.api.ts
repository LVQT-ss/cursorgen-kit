import { apiClient } from '../client';

export interface DepositPromotion {
    id: string;
    nameVi: string;
    nameEn: string;
    descriptionVi?: string;
    descriptionEn?: string;
    discountPercent: number;
    minAmount?: number;
    maxBonus?: number;
    startDate: string;
    endDate?: string;
    isActive: boolean;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateDepositPromotionDto {
    nameVi: string;
    nameEn: string;
    descriptionVi?: string;
    descriptionEn?: string;
    discountPercent: number;
    minAmount?: number;
    maxBonus?: number;
    startDate: string;
    endDate?: string;
    isActive?: boolean;
}

export interface UpdateDepositPromotionDto extends Partial<CreateDepositPromotionDto> { }

export const depositPromotionsApi = {
    /**
     * Get all promotions (ADMIN only)
     */
    getAll: async (): Promise<DepositPromotion[]> => {
        const response = await apiClient.get('/deposit-promotions');
        return response.data;
    },

    /**
     * Get active promotion (PUBLIC)
     */
    getActive: async (): Promise<DepositPromotion | null> => {
        const response = await apiClient.get('/deposit-promotions/active');
        return response.data;
    },

    /**
     * Get promotion by ID (ADMIN only)
     */
    getOne: async (id: string): Promise<DepositPromotion> => {
        const response = await apiClient.get(`/deposit-promotions/${id}`);
        return response.data;
    },

    /**
     * Create promotion (SUPER_ADMIN only)
     */
    create: async (data: CreateDepositPromotionDto): Promise<DepositPromotion> => {
        const response = await apiClient.post('/deposit-promotions', data);
        return response.data;
    },

    /**
     * Update promotion (SUPER_ADMIN only)
     */
    update: async (id: string, data: UpdateDepositPromotionDto): Promise<DepositPromotion> => {
        const response = await apiClient.patch(`/deposit-promotions/${id}`, data);
        return response.data;
    },

    /**
     * Deactivate promotion (SUPER_ADMIN only)
     */
    deactivate: async (id: string): Promise<DepositPromotion> => {
        const response = await apiClient.delete(`/deposit-promotions/${id}`);
        return response.data;
    },
};
