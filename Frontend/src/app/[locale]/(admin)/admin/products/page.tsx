'use client';

import React, { Fragment } from 'react';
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
import { Switch } from '@/components/ui/switch';
import { Plus, MoreHorizontal, ChevronDown, ChevronRight, Edit, Trash2, Search, Package, DollarSign, Eye } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import { categoriesApi } from '@/lib/api/categories.api';
import { domainTypesApi, type DomainType } from '@/lib/api/domain-types.api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { AccountImportModal } from '@/components/features/admin/products/AccountImportModal';
import { ProductPlansModal } from '@/components/features/admin/products/ProductPlansModal';

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

export default function AdminProductsPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [selectedProductId, setSelectedProductId] = React.useState<string | null>(null);
    const [isImportOpen, setIsImportOpen] = React.useState(false);
    const [isPlansOpen, setIsPlansOpen] = React.useState(false);
    const [expandedRows, setExpandedRows] = React.useState<Set<string>>(new Set());
    const [search, setSearch] = React.useState('');
    const [selectedCategoryId, setSelectedCategoryId] = React.useState<string>('');
    const [selectedDomainCode, setSelectedDomainCode] = React.useState<string>('ALL');

    // Fetch domain types for domain selector
    const { data: domainTypes } = useQuery({
        queryKey: ['admin-domain-types'],
        queryFn: async () => {
            const res = await domainTypesApi.getAll();
            const data = (res as any).data || res;
            const items = Array.isArray(data) ? data : (data?.data || []);
            // Only show domains that have products (not SKIN/WEBAPP which use different models)
            return items.filter((d: DomainType) => d.isActive !== false);
        },
        staleTime: 5 * 60 * 1000,
    });

    // Fetch categories for selected domain
    const { data: categoryTabs } = useQuery({
        queryKey: ['admin-product-categories', selectedDomainCode],
        queryFn: async () => {
            const params: Record<string, string> = {};
            if (selectedDomainCode !== 'ALL') params.domainTypeCode = selectedDomainCode;
            const res = await categoriesApi.getAll(params);
            const cats = (res as any)?.data || [];
            return Array.isArray(cats)
                ? cats.filter((c: any) => !c.parentId)
                : [];
        },
        staleTime: 5 * 60 * 1000,
    });

    const toggleRow = (productId: string) => {
        const newSet = new Set(expandedRows);
        if (newSet.has(productId)) {
            newSet.delete(productId);
        } else {
            newSet.add(productId);
        }
        setExpandedRows(newSet);
    };

    const { data, isLoading } = useQuery({
        queryKey: ['admin-products', selectedCategoryId],
        queryFn: () => productsApi.getAdminProducts({
            limit: 500,
            ...(selectedCategoryId ? { categoryId: selectedCategoryId } : {}),
        }),
    });

    const deleteMutation = useMutation({
        mutationFn: productsApi.deleteProduct,
        onSuccess: () => {
            toast.success('Product deleted successfully');
            queryClient.invalidateQueries({ queryKey: ['admin-products'] });
        },
        onError: () => {
            toast.error('Failed to delete product');
        }
    });

    const toggleStatusMutation = useMutation({
        mutationFn: ({ id, status }: { id: string; status: 'ACTIVE' | 'INACTIVE' }) =>
            productsApi.updateProduct(id, { status }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-products'] });
            toast.success('Product status updated');
        },
        onError: () => toast.error('Failed to update status'),
    });

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this product?')) {
            deleteMutation.mutate(id);
        }
    };

    if (isLoading) return <div className="p-8 text-center">Loading products...</div>;

    // Handle double-wrapped data
    const rawProducts = Array.isArray(data) ? data :
        Array.isArray((data as any)?.data) ? (data as any).data :
            (Array.isArray((data as any)?.data?.data) ? (data as any).data.data : []);

    // Filter products
    const products = rawProducts.filter((product: any) => {
        if (!search) return true;
        const searchLower = search.toLowerCase();
        return product.name?.toLowerCase().includes(searchLower) ||
            product.sku?.toLowerCase().includes(searchLower);
    });

    // Stats
    const stats = {
        total: rawProducts.length,
        available: rawProducts.filter((p: any) => p.status === 'AVAILABLE').length,
        sold: rawProducts.filter((p: any) => p.status === 'SOLD').length,
        totalPlans: rawProducts.reduce((acc: number, p: any) => acc + (p._count?.children || 0), 0),
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-medium">Product Management</h3>
                    <p className="text-sm text-muted-foreground">
                        Manage products and their subscription plans.
                    </p>
                </div>
                <Button onClick={() => router.push('/admin/products/create')}>
                    <Plus className="mr-2 h-4 w-4" /> Add Product
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg border bg-card">
                    <div className="flex items-center gap-3">
                        <Package className="h-8 w-8 text-blue-500" />
                        <div>
                            <div className="text-2xl font-bold">{stats.total}</div>
                            <div className="text-xs text-muted-foreground">Total Products</div>
                        </div>
                    </div>
                </div>
                <div className="p-4 rounded-lg border bg-green-50 dark:bg-green-950">
                    <div className="text-2xl font-bold text-green-600">{stats.available}</div>
                    <div className="text-xs text-green-600">Available</div>
                </div>
                <div className="p-4 rounded-lg border bg-gray-50 dark:bg-gray-950">
                    <div className="text-2xl font-bold text-gray-600">{stats.sold}</div>
                    <div className="text-xs text-gray-600">Sold</div>
                </div>
                <div className="p-4 rounded-lg border bg-purple-50 dark:bg-purple-950">
                    <div className="text-2xl font-bold text-purple-600">{stats.totalPlans}</div>
                    <div className="text-xs text-purple-600">Total Plans</div>
                </div>
            </div>

            {/* Domain Type Tabs */}
            <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-muted-foreground mr-1">Domain:</span>
                <Button
                    variant={selectedDomainCode === 'ALL' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => { setSelectedDomainCode('ALL'); setSelectedCategoryId(''); }}
                    className="text-xs"
                >
                    📋 Tất cả
                </Button>
                {(domainTypes || []).map((d: DomainType) => (
                    <Button
                        key={d.id}
                        variant={selectedDomainCode === d.code ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => { setSelectedDomainCode(d.code); setSelectedCategoryId(''); }}
                        className="text-xs"
                    >
                        {d.icon} {d.nameVi}
                    </Button>
                ))}
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-muted-foreground mr-1">Category:</span>
                <Button
                    variant={selectedCategoryId === '' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategoryId('')}
                    className="text-xs"
                >
                    Tất cả
                </Button>
                {(categoryTabs || []).map((cat: any) => (
                    <Button
                        key={cat.id}
                        variant={selectedCategoryId === cat.id ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className="text-xs"
                    >
                        {cat.nameVi || cat.nameEn || cat.name}
                    </Button>
                ))}
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search by name or SKU..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                />
            </div>

            {/* Table */}
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[40px]"></TableHead>
                            <TableHead>SKU</TableHead>
                            <TableHead>Product Name</TableHead>
                            <TableHead>Plans</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products.map((product: any) => {
                            const plans = product.children || [];
                            const plansCount = product.childrenCount || product._count?.children || plans.length;
                            const hasPlans = plansCount > 0;
                            const isExpanded = expandedRows.has(product.id);

                            return (
                                <Fragment key={product.id}>
                                    {/* Main Product Row */}
                                    <TableRow className={isExpanded ? "bg-muted/50" : ""}>
                                        <TableCell>
                                            {hasPlans ? (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6 p-0"
                                                    onClick={() => toggleRow(product.id)}
                                                >
                                                    {isExpanded ? (
                                                        <ChevronDown className="h-4 w-4" />
                                                    ) : (
                                                        <ChevronRight className="h-4 w-4" />
                                                    )}
                                                </Button>
                                            ) : (
                                                <div className="h-6 w-6" />
                                            )}
                                        </TableCell>
                                        <TableCell className="font-mono text-xs">{product.sku}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-medium">{product.name}</span>
                                                {product.category && (
                                                    <span className="text-xs text-muted-foreground">{product.category.name}</span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {hasPlans ? (
                                                <Badge
                                                    variant="outline"
                                                    className="gap-1 cursor-pointer bg-purple-50 text-purple-700 border-purple-200"
                                                    onClick={() => toggleRow(product.id)}
                                                >
                                                    <DollarSign className="h-3 w-3" />
                                                    {plansCount} plans
                                                </Badge>
                                            ) : (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-xs h-7 px-2"
                                                    onClick={() => {
                                                        setSelectedProductId(product.id);
                                                        setIsPlansOpen(true);
                                                    }}
                                                >
                                                    <Plus className="h-3 w-3 mr-1" />
                                                    Add Plan
                                                </Button>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium text-green-600">
                                            {formatCurrency(product.price)}
                                        </TableCell>
                                        <TableCell>
                                            <Switch
                                                checked={product.status === 'ACTIVE'}
                                                onCheckedChange={(checked) =>
                                                    toggleStatusMutation.mutate({
                                                        id: product.id,
                                                        status: checked ? 'ACTIVE' : 'INACTIVE'
                                                    })
                                                }
                                            />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuItem onClick={() => router.push(`/admin/products/edit/${product.id}`)}>
                                                        <Edit className="h-4 w-4 mr-2" />
                                                        Edit Product
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => router.push(`/admin/products/${product.id}/accounts`)}>
                                                        <Eye className="h-4 w-4 mr-2" />
                                                        View Accounts
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => {
                                                        setSelectedProductId(product.id);
                                                        setIsImportOpen(true);
                                                    }}>
                                                        <Plus className="h-4 w-4 mr-2" />
                                                        Import Accounts
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => router.push(`/admin/products/${product.id}/plans`)}>
                                                        <DollarSign className="h-4 w-4 mr-2" />
                                                        Manage Plans
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(product.id)}>
                                                        <Trash2 className="h-4 w-4 mr-2" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>

                                    {/* Expanded Plan Rows - Inline Style */}
                                    {isExpanded && hasPlans && (
                                        <>
                                            {plans.map((plan: any, idx: number) => (
                                                <TableRow key={`${product.id}-plan-${idx}`} className="bg-muted/30 hover:bg-muted/40">
                                                    <TableCell></TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center text-muted-foreground">
                                                            └─
                                                        </div>
                                                    </TableCell>
                                                    <TableCell colSpan={2}>
                                                        <div className="flex items-center gap-2">
                                                            <Badge variant="secondary" className="text-xs">
                                                                {plan.planType || 'SUBSCRIPTION'}
                                                            </Badge>
                                                            <div className="flex flex-col">
                                                                <span className="text-sm font-medium">{plan.planNameVi || plan.name}</span>
                                                                <span className="text-xs text-muted-foreground">{plan.planNameEn}</span>
                                                            </div>
                                                            {(plan._count?.orderItems || 0) > 0 && (
                                                                <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700">
                                                                    {plan._count.orderItems} orders
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-medium text-green-600">
                                                        {formatCurrency(plan.price)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline" className="text-xs">
                                                            {plan.status || 'ACTIVE'}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-7 text-xs"
                                                            onClick={() => {
                                                                setSelectedProductId(product.id);
                                                                setIsPlansOpen(true);
                                                            }}
                                                        >
                                                            <Edit className="h-3 w-3 mr-1" />
                                                            Edit
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                            {/* Add Plan Row */}
                                            <TableRow className="bg-muted/20">
                                                <TableCell colSpan={7}>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="w-full text-xs h-8 text-muted-foreground hover:text-foreground"
                                                        onClick={() => {
                                                            setSelectedProductId(product.id);
                                                            setIsPlansOpen(true);
                                                        }}
                                                    >
                                                        <Plus className="h-3 w-3 mr-1" />
                                                        Add New Plan
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        </>
                                    )}
                                </Fragment>
                            );
                        })}
                        {products.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                    {rawProducts.length > 0 ? 'No products match search.' : 'No products found. Add your first product!'}
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Footer */}
            <div className="text-xs text-muted-foreground">
                Showing {products.length} of {rawProducts.length} products
            </div>

            <AccountImportModal
                isOpen={isImportOpen}
                productId={selectedProductId}
                onClose={() => setIsImportOpen(false)}
            />

            <ProductPlansModal
                isOpen={isPlansOpen}
                productId={selectedProductId}
                onClose={() => setIsPlansOpen(false)}
            />
        </div>
    );
}
