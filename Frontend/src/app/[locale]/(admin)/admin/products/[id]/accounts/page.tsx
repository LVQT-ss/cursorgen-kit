'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Search, Eye, EyeOff, Copy, Package, User, ShoppingCart, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { apiClient } from '@/lib/api/client';
import { toast } from 'sonner';

interface ProductAccount {
    id: string;
    username: string;
    password: string;
    extraInfo: string | null;
    status: 'AVAILABLE' | 'SOLD' | 'RESERVED';
    createdAt: string;
    soldAt: string | null;
    orderId: string | null;
    orderNumber: string | null;
    buyerEmail: string | null;
    buyerName: string | null;
    buyerId: string | null;
}

interface ProductInfo {
    id: string;
    nameVi: string;
    nameEn: string;
    sku: string;
    stockCount: number;
    soldCount: number;
}

interface AccountsResponse {
    product: ProductInfo | null;
    data: ProductAccount[];
    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export default function ProductAccountsPage() {
    const params = useParams();
    const router = useRouter();
    const locale = useLocale();
    const productId = params.id as string;

    const [status, setStatus] = useState<string>('all');
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [page, setPage] = useState(1);
    const [showPasswords, setShowPasswords] = useState<Set<string>>(new Set());

    const { data, isLoading, refetch, isFetching } = useQuery<AccountsResponse>({
        queryKey: ['product-accounts', productId, status, search, page],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (status !== 'all') params.append('status', status);
            if (search) params.append('search', search);
            params.append('page', String(page));
            params.append('limit', '50');

            const res = await apiClient.get(`/products/${productId}/accounts?${params}`);
            return res.data;
        },
    });

    const handleSearch = () => {
        setSearch(searchInput);
        setPage(1);
    };

    const togglePassword = (id: string) => {
        const newSet = new Set(showPasswords);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setShowPasswords(newSet);
    };

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} copied!`);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'AVAILABLE':
                return <Badge className="bg-green-500">{locale === 'vi' ? 'Sẵn sàng' : 'Available'}</Badge>;
            case 'SOLD':
                return <Badge className="bg-blue-500">{locale === 'vi' ? 'Đã bán' : 'Sold'}</Badge>;
            case 'RESERVED':
                return <Badge className="bg-yellow-500">{locale === 'vi' ? 'Đang giữ' : 'Reserved'}</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-10 w-64" />
                <Skeleton className="h-96" />
            </div>
        );
    }

    const product = data?.product;
    const accounts = data?.data || [];
    const meta = data?.meta;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Package className="w-6 h-6" />
                        {product?.nameVi || 'Product Accounts'}
                    </h1>
                    <p className="text-muted-foreground">
                        SKU: {product?.sku} |
                        {locale === 'vi' ? ' Còn' : ' Stock'}: {product?.stockCount} |
                        {locale === 'vi' ? ' Đã bán' : ' Sold'}: {product?.soldCount}
                    </p>
                </div>
                <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
                    <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
                    {locale === 'vi' ? 'Làm mới' : 'Refresh'}
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-wrap gap-4">
                        <div className="flex-1 min-w-[200px]">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder={locale === 'vi' ? 'Tìm username, email buyer, order#...' : 'Search username, buyer email, order#...'}
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <Button onClick={handleSearch}>
                            <Search className="w-4 h-4 mr-2" />
                            {locale === 'vi' ? 'Tìm kiếm' : 'Search'}
                        </Button>
                        <Select value={status} onValueChange={(val) => { setStatus(val); setPage(1); }}>
                            <SelectTrigger className="w-[150px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">{locale === 'vi' ? 'Tất cả' : 'All'}</SelectItem>
                                <SelectItem value="AVAILABLE">{locale === 'vi' ? 'Sẵn sàng' : 'Available'}</SelectItem>
                                <SelectItem value="SOLD">{locale === 'vi' ? 'Đã bán' : 'Sold'}</SelectItem>
                                <SelectItem value="RESERVED">{locale === 'vi' ? 'Đang giữ' : 'Reserved'}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-green-600">
                            {locale === 'vi' ? 'Sẵn sàng' : 'Available'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{product?.stockCount || 0}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-blue-600">
                            {locale === 'vi' ? 'Đã bán' : 'Sold'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{product?.soldCount || 0}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">
                            {locale === 'vi' ? 'Hiển thị' : 'Showing'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{accounts.length} / {meta?.total || 0}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Accounts Table */}
            <Card>
                <CardHeader>
                    <CardTitle>{locale === 'vi' ? 'Danh sách tài khoản' : 'Account List'}</CardTitle>
                    <CardDescription>
                        {locale === 'vi'
                            ? 'Xem chi tiết tài khoản, trạng thái và thông tin người mua'
                            : 'View account details, status and buyer information'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {accounts.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>{locale === 'vi' ? 'Không có tài khoản nào' : 'No accounts found'}</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Username</TableHead>
                                        <TableHead>Password</TableHead>
                                        <TableHead>Extra Info</TableHead>
                                        <TableHead>{locale === 'vi' ? 'Trạng thái' : 'Status'}</TableHead>
                                        <TableHead>{locale === 'vi' ? 'Người mua' : 'Buyer'}</TableHead>
                                        <TableHead>{locale === 'vi' ? 'Đơn hàng' : 'Order'}</TableHead>
                                        <TableHead>{locale === 'vi' ? 'Ngày bán' : 'Sold Date'}</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {accounts.map((account) => (
                                        <TableRow key={account.id} className={account.status === 'SOLD' ? 'bg-blue-50/50 dark:bg-blue-950/10' : ''}>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <code className="text-sm bg-muted px-2 py-1 rounded">
                                                        {account.username}
                                                    </code>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-6 w-6"
                                                        onClick={() => copyToClipboard(account.username, 'Username')}
                                                    >
                                                        <Copy className="w-3 h-3" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <code className="text-sm bg-muted px-2 py-1 rounded font-mono">
                                                        {showPasswords.has(account.id) ? account.password : '••••••••'}
                                                    </code>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-6 w-6"
                                                        onClick={() => togglePassword(account.id)}
                                                    >
                                                        {showPasswords.has(account.id) ? (
                                                            <EyeOff className="w-3 h-3" />
                                                        ) : (
                                                            <Eye className="w-3 h-3" />
                                                        )}
                                                    </Button>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-6 w-6"
                                                        onClick={() => copyToClipboard(account.password, 'Password')}
                                                    >
                                                        <Copy className="w-3 h-3" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {account.extraInfo ? (
                                                    <span className="text-sm text-muted-foreground">{account.extraInfo}</span>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                            </TableCell>
                                            <TableCell>{getStatusBadge(account.status)}</TableCell>
                                            <TableCell>
                                                {account.buyerEmail ? (
                                                    <div className="flex items-center gap-2">
                                                        <User className="w-4 h-4 text-muted-foreground" />
                                                        <div>
                                                            <p className="text-sm font-medium">{account.buyerName || 'N/A'}</p>
                                                            <p className="text-xs text-muted-foreground">{account.buyerEmail}</p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {account.orderNumber ? (
                                                    <Link href={`/${locale}/admin/orders?search=${account.orderNumber}`}>
                                                        <Badge variant="outline" className="cursor-pointer hover:bg-muted">
                                                            <ShoppingCart className="w-3 h-3 mr-1" />
                                                            {account.orderNumber}
                                                        </Badge>
                                                    </Link>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {account.soldAt ? (
                                                    <span className="text-sm">
                                                        {new Date(account.soldAt).toLocaleDateString(locale === 'vi' ? 'vi-VN' : 'en-US')}
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}

                    {/* Pagination */}
                    {meta && meta.totalPages > 1 && (
                        <div className="flex items-center justify-center gap-2 mt-4 pt-4 border-t">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page <= 1}
                                onClick={() => setPage(p => p - 1)}
                            >
                                {locale === 'vi' ? 'Trước' : 'Previous'}
                            </Button>
                            <span className="text-sm text-muted-foreground">
                                {locale === 'vi' ? 'Trang' : 'Page'} {page} / {meta.totalPages}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= meta.totalPages}
                                onClick={() => setPage(p => p + 1)}
                            >
                                {locale === 'vi' ? 'Tiếp' : 'Next'}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
