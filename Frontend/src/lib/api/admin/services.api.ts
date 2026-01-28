
import { apiClient } from "@/lib/api/client";

export interface CreateServiceDto {
    nameVi: string;
    nameEn: string;
    slugVi: string;
    slugEn: string;
    inputType?: 'UID_ONLY' | 'CREDENTIALS' | 'LINK_ONLY';
    gameCode: string;
    image?: string;
    sortOrder?: number;
    pricingOptions?: any[];
}

export interface UpdateServiceDto extends Partial<CreateServiceDto> {
    isActive?: boolean;
}

export const adminServicesApi = {
    getAll: () => apiClient.get<any[]>('/topup/services/all'),
    create: (data: CreateServiceDto) => apiClient.post('/topup/services', data),
    update: (id: string, data: UpdateServiceDto) => apiClient.patch(`/topup/services/${id}`, data),
    delete: (id: string) => apiClient.delete(`/topup/services/${id}`),
};
