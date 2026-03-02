import { apiClient } from './client';
import { ApiResponse } from '@/types';

export type RefundReason =
    | 'ACCOUNT_INVALID'
    | 'ACCOUNT_BANNED'
    | 'WRONG_PRODUCT'
    | 'DUPLICATE_DELIVERY'
    | 'OTHER';

export type RefundReportStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';

export interface RefundReport {
    id: string;
    reportNumber: string;
    orderNumber?: string;
    orderId: string;
    paymentId: string;
    reason: RefundReason;
    description: string;
    evidenceUrls: string[];
    status: RefundReportStatus;
    refundAmount: number;
    createdAt: string;
    reviewedAt?: string;
    adminNote?: string;
    deadline?: string;
}

export interface CreateRefundReportDto {
    orderId: string;
    paymentId: string;
    reason: RefundReason;
    description: string;
    evidenceUrls?: string[];
}

export const REFUND_REASONS: { value: RefundReason; labelVi: string; labelEn: string }[] = [
    { value: 'ACCOUNT_INVALID', labelVi: 'Tài khoản không đúng / không đăng nhập được', labelEn: 'Account invalid / cannot login' },
    { value: 'ACCOUNT_BANNED', labelVi: 'Tài khoản bị khóa / cấm', labelEn: 'Account banned / locked' },
    { value: 'WRONG_PRODUCT', labelVi: 'Giao sai sản phẩm', labelEn: 'Wrong product delivered' },
    { value: 'DUPLICATE_DELIVERY', labelVi: 'Giao trùng tài khoản', labelEn: 'Duplicate delivery' },
    { value: 'OTHER', labelVi: 'Lý do khác', labelEn: 'Other reason' },
];

export const refundReportsApi = {
    create: (data: CreateRefundReportDto) =>
        apiClient.post<any, ApiResponse<RefundReport>>('/refund-reports', data),

    getUserReports: (params?: { status?: string; page?: number; limit?: number }) =>
        apiClient.get<any, ApiResponse<{ data: RefundReport[]; meta: { page: number; limit: number; total: number; totalPages: number } }>>(
            '/refund-reports',
            { params }
        ),

    getReportById: (id: string) =>
        apiClient.get<any, ApiResponse<RefundReport>>(`/refund-reports/${id}`),

    // Staff APIs
    getStaffReports: (params?: { status?: string; page?: number; limit?: number }) =>
        apiClient.get<any, ApiResponse<{ data: RefundReport[]; meta: { page: number; limit: number; total: number; totalPages: number } }>>(
            '/staff/refund-reports',
            { params }
        ),

    approve: (id: string, data: { refundAmount: number; adminNote?: string }) =>
        apiClient.post<any, ApiResponse<RefundReport>>(`/staff/refund-reports/${id}/approve`, data),

    reject: (id: string, data?: { adminNote?: string }) =>
        apiClient.post<any, ApiResponse<RefundReport>>(`/staff/refund-reports/${id}/reject`, data || {}),
};
