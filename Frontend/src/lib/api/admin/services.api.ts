
import { apiClient } from "@/lib/api/client";

export interface CreateServiceDto {
    nameVi: string;
    nameEn: string;
    slugVi: string;
    slugEn: string;
    inputType?: 'UID_ONLY' | 'CREDENTIALS' | 'LINK_ONLY';
    gameCode: string;
    image?: string;
    categoryId?: string;
    sortOrder?: number;
    pricingOptions?: any[];
}

export interface UpdateServiceDto extends Partial<CreateServiceDto> {
    isActive?: boolean;
}

export const adminServicesApi = {
    getAll: async () => {
        const res = await apiClient.get<any>('/topup/services/all');
        return res.data || res; // Handle both wrapped and unwrapped response
    },
    create: (data: CreateServiceDto) => apiClient.post('/topup/services', data),
    update: (id: string, data: UpdateServiceDto) => apiClient.patch(`/topup/services/${id}`, data),
    delete: (id: string) => apiClient.delete(`/topup/services/${id}`),
};
