'use client';

import { useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ArrowLeft, Search, Eye, EyeOff, Copy, Package, User, ShoppingCart, RefreshCw, Plus, Upload, Trash2, Loader2 } from 'lucide-react';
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
    const queryClient = useQueryClient();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [status, setStatus] = useState<string>('all');
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [page, setPage] = useState(1);
    const [showPasswords, setShowPasswords] = useState<Set<string>>(new Set());

    // Dialog states
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
    const [importText, setImportText] = useState('');
    const [singleAccount, setSingleAccount] = useState({ username: '', password: '', extraInfo: '' });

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

    // Add single account mutation
    const addAccountMutation = useMutation({
        mutationFn: async (account: { username: string; password: string; extraInfo?: string }) => {
            return apiClient.post(`/products/${productId}/import-accounts`, { accounts: [account] });
        },
        onSuccess: () => {
            toast.success(locale === 'vi' ? 'Đã thêm tài khoản!' : 'Account added!');
            setIsAddDialogOpen(false);
            setSingleAccount({ username: '', password: '', extraInfo: '' });
            refetch();
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || 'Failed to add account');
        },
    });

    // Bulk import mutation
    const importAccountMutation = useMutation({
        mutationFn: async (accounts: Array<{ username: string; password: string; extraInfo?: string }>) => {
            return apiClient.post(`/products/${productId}/import-accounts`, { accounts });
        },
        onSuccess: (data: any) => {
            const count = data?.data?.count || data?.count || accounts.length;
            toast.success(locale === 'vi' ? `Đã import ${count} tài khoản!` : `Imported ${count} accounts!`);
            setIsImportDialogOpen(false);
            setImportText('');
            refetch();
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || 'Failed to import accounts');
        },
    });

    const handleAddAccount = () => {
        if (!singleAccount.username || !singleAccount.password) {
            toast.error(locale === 'vi' ? 'Username và Password là bắt buộc' : 'Username and Password are required');
            return;
        }
        addAccountMutation.mutate(singleAccount);
    };

    const handleImportAccounts = () => {
        if (!importText.trim()) {
            toast.error(locale === 'vi' ? 'Vui lòng nhập dữ liệu' : 'Please enter data');
            return;
        }

        // Parse accounts: support format "username:password" or "username:password:extra"
        const lines = importText.trim().split('\n').filter(line => line.trim());
        const accounts = lines.map(line => {
            const parts = line.split(/[:\t|]/); // Support : or tab or | as delimiter
            return {
                username: parts[0]?.trim() || '',
                password: parts[1]?.trim() || '',
                extraInfo: parts.slice(2).join(':').trim() || undefined,
            };
        }).filter(acc => acc.username && acc.password);

        if (accounts.length === 0) {
            toast.error(locale === 'vi' ? 'Không tìm thấy tài khoản hợp lệ' : 'No valid accounts found');
            return;
        }

        importAccountMutation.mutate(accounts);
    };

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
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
                        <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
                        {locale === 'vi' ? 'Làm mới' : 'Refresh'}
                    </Button>
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        {locale === 'vi' ? 'Thêm' : 'Add'}
                    </Button>
                    <Button onClick={() => setIsImportDialogOpen(true)}>
                        <Upload className="w-4 h-4 mr-2" />
                        {locale === 'vi' ? 'Import hàng loạt' : 'Bulk Import'}
                    </Button>
                </div>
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

            {/* Add Single Account Dialog */}
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{locale === 'vi' ? 'Thêm tài khoản' : 'Add Account'}</DialogTitle>
                        <DialogDescription>
                            {locale === 'vi' ? 'Thêm một tài khoản mới cho sản phẩm này' : 'Add a new account for this product'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Username *</Label>
                            <Input
                                value={singleAccount.username}
                                onChange={(e) => setSingleAccount(prev => ({ ...prev, username: e.target.value }))}
                                placeholder="username123"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Password *</Label>
                            <Input
                                value={singleAccount.password}
                                onChange={(e) => setSingleAccount(prev => ({ ...prev, password: e.target.value }))}
                                placeholder="••••••••"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{locale === 'vi' ? 'Thông tin thêm' : 'Extra Info'}</Label>
                            <Input
                                value={singleAccount.extraInfo}
                                onChange={(e) => setSingleAccount(prev => ({ ...prev, extraInfo: e.target.value }))}
                                placeholder={locale === 'vi' ? 'Email recovery, số điện thoại...' : 'Recovery email, phone...'}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsAddDialogOpen(false)}>
                            {locale === 'vi' ? 'Hủy' : 'Cancel'}
                        </Button>
                        <Button onClick={handleAddAccount} disabled={addAccountMutation.isPending}>
                            {addAccountMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {locale === 'vi' ? 'Thêm' : 'Add'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Bulk Import Dialog */}
            <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{locale === 'vi' ? 'Import tài khoản hàng loạt' : 'Bulk Import Accounts'}</DialogTitle>
                        <DialogDescription>
                            {locale === 'vi'
                                ? 'Nhập nhiều tài khoản, mỗi dòng một tài khoản. Format: username:password hoặc username:password:extraInfo'
                                : 'Enter multiple accounts, one per line. Format: username:password or username:password:extraInfo'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <Textarea
                            value={importText}
                            onChange={(e) => setImportText(e.target.value)}
                            placeholder={`user1:pass123\nuser2:pass456:extra@email.com\nuser3:pass789:0901234567`}
                            className="min-h-[300px] font-mono text-sm"
                        />
                        <p className="text-sm text-muted-foreground">
                            {locale === 'vi'
                                ? `Đã phát hiện ${importText.trim().split('\n').filter(l => l.trim() && l.includes(':')).length} tài khoản`
                                : `Detected ${importText.trim().split('\n').filter(l => l.trim() && l.includes(':')).length} accounts`}
                        </p>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsImportDialogOpen(false)}>
                            {locale === 'vi' ? 'Hủy' : 'Cancel'}
                        </Button>
                        <Button onClick={handleImportAccounts} disabled={importAccountMutation.isPending}>
                            {importAccountMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            <Upload className="w-4 h-4 mr-2" />
                            {locale === 'vi' ? 'Import' : 'Import'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
