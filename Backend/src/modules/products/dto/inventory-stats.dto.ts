import { IsOptional, IsString, IsIn } from 'class-validator';

export class InventoryFilterDto {
    @IsOptional()
    @IsString()
    productId?: string;

    @IsOptional()
    @IsString()
    @IsIn(['AVAILABLE', 'SOLD', 'RESERVED'])
    status?: string;

    @IsOptional()
    @IsString()
    categoryId?: string;
}

export interface InventoryStatsResponse {
    totalAccounts: number;
    availableAccounts: number;
    soldAccounts: number;
    reservedAccounts: number;
    productStats: ProductInventoryStat[];
}

export interface ProductInventoryStat {
    productId: string;
    productName: string;
    productSku: string;
    categoryName: string;
    available: number;
    sold: number;
    reserved: number;
    total: number;
    pendingOrders: number; // Orders waiting for stock
}
