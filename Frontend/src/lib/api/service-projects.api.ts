import { apiClient } from './client';

export const serviceProjectsApi = {
    // ========== Customer ==========

    async create(data: {
        serviceType: string;
        requirements: Record<string, any>;
        tierLabel?: string;
    }) {
        return apiClient.post('/service-projects', data);
    },

    async getMyProjects() {
        return apiClient.get('/service-projects');
    },

    async getProject(id: string) {
        return apiClient.get(`/service-projects/${id}`);
    },

    async sendMessage(id: string, data: {
        content: string;
        contentType?: string;
        attachments?: { name: string; url: string; size: number; type: string }[];
    }) {
        return apiClient.post(`/service-projects/${id}/messages`, data);
    },

    async approveDelivery(id: string) {
        return apiClient.patch(`/service-projects/${id}/approve`);
    },

    async requestRevision(id: string, data: { revisionNote: string }) {
        return apiClient.patch(`/service-projects/${id}/revision`, data);
    },

    async payDeposit(id: string) {
        return apiClient.post(`/service-projects/${id}/pay-deposit`);
    },

    async payFinal(id: string) {
        return apiClient.post(`/service-projects/${id}/pay-final`);
    },

    async rateProject(id: string, data: { rating: number; review?: string }) {
        return apiClient.patch(`/service-projects/${id}/rate`, data);
    },

    // ========== Admin ==========

    async adminGetAll(params?: {
        page?: number;
        limit?: number;
        search?: string;
        status?: string;
        serviceType?: string;
        dateFrom?: string;
        dateTo?: string;
    }) {
        return apiClient.get('/service-projects/admin/all', { params });
    },

    async adminGetStats() {
        return apiClient.get('/service-projects/admin/stats');
    },

    async adminGetProject(id: string) {
        return apiClient.get(`/service-projects/admin/${id}`);
    },

    async adminSendQuote(id: string, data: {
        quotedPrice: number;
        estimatedDays?: number;
        adminNote?: string;
    }) {
        return apiClient.patch(`/service-projects/admin/${id}/quote`, data);
    },

    async adminUpdateStatus(id: string, data: { status: string; adminNote?: string }) {
        return apiClient.patch(`/service-projects/admin/${id}/status`, data);
    },

    async adminUpdateProgress(id: string, data: { progressPercent: number; progressNote?: string }) {
        return apiClient.patch(`/service-projects/admin/${id}/progress`, data);
    },

    async adminUploadDelivery(id: string, data: {
        deliveryUrl?: string;
        deliveryFiles?: { name: string; url: string; size: number; uploadedAt: string }[];
        deliveryNote?: string;
    }) {
        return apiClient.patch(`/service-projects/admin/${id}/delivery`, data);
    },

    async adminSendMessage(id: string, data: {
        content: string;
        contentType?: string;
        attachments?: { name: string; url: string; size: number; type: string }[];
    }) {
        return apiClient.post(`/service-projects/admin/${id}/messages`, data);
    },

    async adminCancel(id: string, data: { cancelReason: string; refundAmount?: number }) {
        return apiClient.patch(`/service-projects/admin/${id}/cancel`, data);
    },
};
