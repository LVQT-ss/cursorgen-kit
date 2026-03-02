'use client';

import { useState, useMemo } from 'react';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Package, TrendingUp, AlertTriangle, Database, RefreshCw, ChevronRight, Search, Filter } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { apiClient } from '@/lib/api/client';

interface InventoryStats {
    totalAccounts: number;
    availableAccounts: number;
    soldAccounts: number;
    reservedAccounts: number;
    productStats: Array<{
        productId: string;
        productName: string;
        productSku: string;
        categoryName: string;
        available: number;
        sold: number;
        reserved: number;
        total: number;
        pendingOrders: number;
        stockShortage: number;
    }>;
}

export default function InventoryPage() {
    const locale = useLocale();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    const { data, isLoading, refetch, isFetching } = useQuery<InventoryStats>({
        queryKey: ['admin-inventory-stats'],
        queryFn: async () => {
            const res = await apiClient.get('/products/admin/inventory-stats');
            return res.data;
        },
    });

    // const { data: lowStockData } = useQuery({
    //     queryKey: ['admin-low-stock'],
    //     queryFn: async () => {
    //         const res = await apiClient.get('/products/admin/low-stock?threshold=10');
    //         return res.data;
    //     },
    // });

    const categories = useMemo(() => {
        const productStats = data?.productStats || [];
        const names = [...new Set(productStats.map(p => p.categoryName).filter(Boolean))];
        return names.sort((a, b) => a.localeCompare(b));
    }, [data?.productStats]);

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4].map(i => (
                        <Skeleton key={i} className="h-32" />
                    ))}
                </div>
                <Skeleton className="h-96" />
            </div>
        );
    }

    const stats = data || {
        totalAccounts: 0,
        availableAccounts: 0,
        soldAccounts: 0,
        reservedAccounts: 0,
        productStats: [],
    };

    const availablePercent = stats.totalAccounts > 0
        ? Math.round((stats.availableAccounts / stats.totalAccounts) * 100)
        : 0;

    const productsWithShortage = stats.productStats.filter(p => p.stockShortage > 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">
                        {locale === 'vi' ? 'Quản lý Kho Tài Khoản' : 'Inventory Management'}
                    </h1>
                    <p className="text-muted-foreground">
                        {locale === 'vi'
                            ? 'Theo dõi số lượng tài khoản và trạng thái giao hàng'
                            : 'Track account inventory and delivery status'}
                    </p>
                </div>
                <Button
                    variant="outline"
                    onClick={() => refetch()}
                    disabled={isFetching}
                >
                    <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
                    {locale === 'vi' ? 'Làm mới' : 'Refresh'}
                </Button>
            </div>

            {/* Overview Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            {locale === 'vi' ? 'Tổng tài khoản' : 'Total Accounts'}
                        </CardTitle>
                        <Database className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalAccounts.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {locale === 'vi' ? 'Trong hệ thống' : 'In the system'}
                        </p>
                    </CardContent>
                </Card>

                <Card className="border-green-200 bg-green-50/50 dark:bg-green-950/20">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-green-700 dark:text-green-400">
                            {locale === 'vi' ? 'Sẵn sàng giao' : 'Available'}
                        </CardTitle>
                        <Package className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-700 dark:text-green-400">
                            {stats.availableAccounts.toLocaleString()}
                        </div>
                        <Progress value={availablePercent} className="mt-2 h-2" />
                        <p className="text-xs text-muted-foreground mt-1">
                            {availablePercent}% {locale === 'vi' ? 'của tổng' : 'of total'}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            {locale === 'vi' ? 'Đã bán' : 'Sold'}
                        </CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.soldAccounts.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {locale === 'vi' ? 'Đã giao cho khách' : 'Delivered to customers'}
                        </p>
                    </CardContent>
                </Card>

                <Card className={productsWithShortage.length > 0 ? 'border-amber-300 bg-amber-50/50 dark:bg-amber-950/20' : ''}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className={`text-sm font-medium ${productsWithShortage.length > 0 ? 'text-amber-700 dark:text-amber-400' : ''}`}>
                            {locale === 'vi' ? 'Thiếu hàng' : 'Stock Shortage'}
                        </CardTitle>
                        <AlertTriangle className={`h-4 w-4 ${productsWithShortage.length > 0 ? 'text-amber-600' : 'text-muted-foreground'}`} />
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${productsWithShortage.length > 0 ? 'text-amber-700 dark:text-amber-400' : ''}`}>
                            {productsWithShortage.length}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {locale === 'vi' ? 'Sản phẩm có đơn chờ' : 'Products with pending orders'}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Low Stock Alert - temporarily hidden */}
            {/* {lowStockProducts.length > 0 && (
                <Card className="border-red-200 bg-red-50/50 dark:bg-red-950/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-400">
                            <AlertTriangle className="w-5 h-5" />
                            {locale === 'vi' ? 'Cảnh báo sắp hết hàng' : 'Low Stock Alert'}
                        </CardTitle>
                        <CardDescription>
                            {locale === 'vi'
                                ? 'Các sản phẩm có ít hơn 10 tài khoản còn lại'
                                : 'Products with less than 10 accounts remaining'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {lowStockProducts.map((product: any) => (
                                <Badge key={product.id} variant="destructive" className="text-sm">
                                    {product.nameVi} ({product.stockCount} left)
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )} */}

            {/* Products with Pending Orders (Shortage) */}
            {productsWithShortage.length > 0 && (
                <Card className="border-amber-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                            <AlertTriangle className="w-5 h-5" />
                            {locale === 'vi' ? 'Đơn hàng đang chờ stock' : 'Orders Waiting for Stock'}
                        </CardTitle>
                        <CardDescription>
                            {locale === 'vi'
                                ? 'Các đơn hàng đã thanh toán nhưng chưa đủ tài khoản để giao'
                                : 'Paid orders waiting for account inventory'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{locale === 'vi' ? 'Sản phẩm' : 'Product'}</TableHead>
                                    <TableHead>{locale === 'vi' ? 'Cần giao' : 'Need to Deliver'}</TableHead>
                                    <TableHead>{locale === 'vi' ? 'Còn lại' : 'Available'}</TableHead>
                                    <TableHead>{locale === 'vi' ? 'Thiếu' : 'Shortage'}</TableHead>
                                    <TableHead></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {productsWithShortage.map((product) => (
                                    <TableRow key={product.productId}>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{product.productName}</p>
                                                <p className="text-xs text-muted-foreground">{product.productSku}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{product.pendingOrders}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">{product.available}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="destructive">{product.stockShortage}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Link href={`/${locale}/admin/products/${product.productId}/accounts`}>
                                                <Button size="sm" variant="outline">
                                                    {locale === 'vi' ? 'Xem' : 'View'}
                                                    <ChevronRight className="w-4 h-4 ml-1" />
                                                </Button>
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}

            {/* All Products Inventory */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>{locale === 'vi' ? 'Kho theo sản phẩm' : 'Inventory by Product'}</CardTitle>
                            <CardDescription>
                                {locale === 'vi'
                                    ? 'Chi tiết số lượng tài khoản theo từng sản phẩm'
                                    : 'Detailed account inventory by product'}
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                <SelectTrigger className="w-[160px] h-9 text-sm">
                                    <Filter className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                                    <SelectValue placeholder={locale === 'vi' ? 'Danh mục' : 'Category'} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        {locale === 'vi' ? 'Tất cả' : 'All'}
                                    </SelectItem>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat} value={cat}>
                                            {cat}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <div className="relative w-56">
                                <Search className="absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder={locale === 'vi' ? 'Tìm sản phẩm...' : 'Search products...'}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-8 h-9 text-sm"
                                />
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{locale === 'vi' ? 'Sản phẩm' : 'Product'}</TableHead>
                                <TableHead>{locale === 'vi' ? 'Danh mục' : 'Category'}</TableHead>
                                <TableHead className="text-center">{locale === 'vi' ? 'Sẵn sàng' : 'Available'}</TableHead>
                                <TableHead className="text-center">{locale === 'vi' ? 'Đã bán' : 'Sold'}</TableHead>
                                <TableHead className="text-center">{locale === 'vi' ? 'Tổng' : 'Total'}</TableHead>
                                <TableHead className="text-center">{locale === 'vi' ? 'Đơn chờ' : 'Pending'}</TableHead>
                                <TableHead></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {stats.productStats
                                .filter((p) => {
                                    if (selectedCategory !== 'all' && p.categoryName !== selectedCategory) return false;
                                    if (!searchQuery) return true;
                                    const q = searchQuery.toLowerCase();
                                    return p.productName.toLowerCase().includes(q)
                                        || p.productSku.toLowerCase().includes(q)
                                        || p.categoryName.toLowerCase().includes(q);
                                })
                                .map((product) => (
                                    <TableRow key={product.productId} className={product.stockShortage > 0 ? 'bg-amber-50/50 dark:bg-amber-950/10' : ''}>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{product.productName}</p>
                                                <p className="text-xs text-muted-foreground">{product.productSku}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{product.categoryName}</Badge>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <span className={`font-semibold ${product.available > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {product.available}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-center">{product.sold}</TableCell>
                                        <TableCell className="text-center">{product.total}</TableCell>
                                        <TableCell className="text-center">
                                            {product.pendingOrders > 0 ? (
                                                <Badge variant={product.stockShortage > 0 ? 'destructive' : 'secondary'}>
                                                    {product.pendingOrders}
                                                </Badge>
                                            ) : (
                                                <span className="text-muted-foreground">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Link href={`/${locale}/admin/products/${product.productId}/accounts`}>
                                                <Button size="sm" variant="ghost" title={locale === 'vi' ? 'Xem tài khoản' : 'View accounts'}>
                                                    <ChevronRight className="w-4 h-4" />
                                                </Button>
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
