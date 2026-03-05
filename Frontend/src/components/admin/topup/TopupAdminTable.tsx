'use client';

import { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminTopupApi } from '@/lib/api/admin/topup.api';
import { useCategoriesByDomain } from '@/hooks/useCachedCategories';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import { Check, X, Search, ShoppingBag, Gamepad2, Users2, Zap, Clock } from 'lucide-react';
import { TopupActionDialog } from './TopupActionDialog';
import { TopupRequest } from '@/types';

export function TopupAdminTable({ initialTypeFilter = 'ALL' }: { initialTypeFilter?: string }) {
    const queryClient = useQueryClient();
    const [selectedRequest, setSelectedRequest] = useState<TopupRequest | null>(null);
    const [actionType, setActionType] = useState<'APPROVE' | 'REJECT' | null>(null);
    const [typeFilter, setTypeFilter] = useState<string>(initialTypeFilter);
    const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
    const [search, setSearch] = useState('');

    // Fetch categories for SERVICE + SOCIAL_SERVICE domains
    const { data: serviceCategories = [] } = useCategoriesByDomain('SERVICE');
    const { data: socialCategories = [] } = useCategoriesByDomain('SOCIAL_SERVICE');
    const categories = useMemo(() => [...serviceCategories, ...socialCategories], [serviceCategories, socialCategories]);

    // Sync filter with URL params
    useEffect(() => {
        setTypeFilter(initialTypeFilter);
    }, [initialTypeFilter]);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-topup-pending'],
        queryFn: adminTopupApi.getPendingRequests,
    });

    const allRequests = Array.isArray(data?.data) ? data.data : [];

    // Stats summary
    const stats = useMemo(() => ({
        total: allRequests.length,
        gameTopup: allRequests.filter((r: any) => r.service?.inputType === 'UID_ONLY').length,
        social: allRequests.filter((r: any) => r.service?.inputType === 'LINK_ONLY').length,
        boosting: allRequests.filter((r: any) => r.service?.inputType === 'CREDENTIALS').length,
    }), [allRequests]);

    // Filter by service inputType, category and search
    const requests = useMemo(() => {
        return allRequests.filter((req: any) => {
            // Filter by type
            if (typeFilter !== 'ALL' && req.service?.inputType !== typeFilter) return false;

            // Filter by category
            if (categoryFilter !== 'ALL' && req.service?.categoryId !== categoryFilter) return false;

            // Filter by search
            if (search) {
                const searchLower = search.toLowerCase();
                const matchService = req.service?.nameVi?.toLowerCase().includes(searchLower) ||
                    req.service?.nameEn?.toLowerCase().includes(searchLower);
                const matchUser = req.user?.fullName?.toLowerCase().includes(searchLower) ||
                    req.user?.email?.toLowerCase().includes(searchLower);
                const matchRequest = req.requestNumber?.toLowerCase().includes(searchLower);
                if (!matchService && !matchUser && !matchRequest) return false;
            }
            return true;
        });
    }, [allRequests, typeFilter, categoryFilter, search]);

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

    const handleAction = (req: TopupRequest, type: 'APPROVE' | 'REJECT') => {
        setSelectedRequest(req);
        setActionType(type);
    };

    const getTypeBadge = (inputType: string) => {
        switch (inputType) {
            case 'UID_ONLY':
                return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200">Game Topup</Badge>;
            case 'LINK_ONLY':
                return <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200">Social MXH</Badge>;
            case 'CREDENTIALS':
                return <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200">Boosting</Badge>;
            default:
                return <Badge variant="outline">{inputType}</Badge>;
        }
    };

    return (
        <div className="space-y-4">
            {/* Stats Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-l-4 border-l-gray-400">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-bold">{stats.total}</p>
                                <p className="text-xs text-muted-foreground">Total Orders</p>
                            </div>
                            <ShoppingBag className="h-8 w-8 text-gray-400" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-bold text-blue-600">{stats.gameTopup}</p>
                                <p className="text-xs text-muted-foreground">Game Topup</p>
                            </div>
                            <Gamepad2 className="h-8 w-8 text-blue-400" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-purple-500">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-bold text-purple-600">{stats.social}</p>
                                <p className="text-xs text-muted-foreground">Social MXH</p>
                            </div>
                            <Users2 className="h-8 w-8 text-purple-400" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-orange-500">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-bold text-orange-600">{stats.boosting}</p>
                                <p className="text-xs text-muted-foreground">Boosting</p>
                            </div>
                            <Zap className="h-8 w-8 text-orange-400" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by request #, user, or service..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ALL">All Types</SelectItem>
                        <SelectItem value="UID_ONLY">Game Topup</SelectItem>
                        <SelectItem value="LINK_ONLY">Social MXH</SelectItem>
                        <SelectItem value="CREDENTIALS">Boosting</SelectItem>
                    </SelectContent>
                </Select>
                {categories.length > 0 && (
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <SelectValue placeholder="All Categories" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Categories</SelectItem>
                            {categories.map((cat: any) => (
                                <SelectItem key={cat.id} value={cat.id}>
                                    {cat.nameVi}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            </div>

            {/* Table */}
            <div className="rounded-md border overflow-x-auto">
                <Table className="w-full">
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[100px]">Request #</TableHead>
                            <TableHead className="min-w-[150px]">User</TableHead>
                            <TableHead className="w-[100px]">Type</TableHead>
                            <TableHead className="min-w-[150px]">Service</TableHead>
                            <TableHead className="min-w-[120px]">Details</TableHead>
                            <TableHead className="w-[100px]">Price</TableHead>
                            <TableHead className="w-[120px]">Time</TableHead>
                            <TableHead className="w-[80px] text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center h-24">
                                    Loading pending requests...
                                </TableCell>
                            </TableRow>
                        ) : requests.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                                    No orders match filters.
                                </TableCell>
                            </TableRow>
                        ) : (
                            requests.map((req: TopupRequest) => (
                                <TableRow key={req.id}>
                                    <TableCell className="font-mono text-xs">{req.requestNumber}</TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{req.user?.fullName || 'Unknown'}</span>
                                            <span className="text-xs text-muted-foreground">{req.user?.email}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {getTypeBadge(req.service?.inputType || 'UID_ONLY')}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{req.service?.nameVi || req.service?.nameEn}</span>
                                            <span className="text-xs text-muted-foreground">{req.topupAmount} (Amount)</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-xs max-w-[200px] truncate" title={req.facebookLink || req.targetUid || req.gameUsername}>
                                            {req.facebookLink && <span className="text-blue-500">{req.facebookLink}</span>}
                                            {req.targetUid && <span>UID: {req.targetUid}</span>}
                                            {req.gameUsername && <span>User: {req.gameUsername}</span>}
                                            {!req.facebookLink && !req.targetUid && !req.gameUsername && <span className="text-muted-foreground">-</span>}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-medium text-green-600">
                                        {formatCurrency(req.price)}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground whitespace-nowrap">
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            {formatDistanceToNow(new Date(req.createdAt), { addSuffix: true })}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleAction(req, 'APPROVE')}
                                                className="h-8 w-8 p-0 border-green-200 hover:bg-green-50 hover:text-green-600 dark:border-green-900 dark:hover:bg-green-900/20"
                                            >
                                                <Check className="h-4 w-4" />
                                                <span className="sr-only">Approve</span>
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleAction(req, 'REJECT')}
                                                className="h-8 w-8 p-0 border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-red-900 dark:hover:bg-red-900/20 text-destructive"
                                            >
                                                <X className="h-4 w-4" />
                                                <span className="sr-only">Reject</span>
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {selectedRequest && actionType && (
                <TopupActionDialog
                    open={!!selectedRequest}
                    onOpenChange={(open) => !open && setSelectedRequest(null)}
                    request={selectedRequest}
                    action={actionType}
                />
            )}
        </div>
    );
}
