'use client';

import React from 'react';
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
import { Plus, MoreHorizontal, ChevronDown, ChevronRight } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { AccountImportModal } from '@/components/features/admin/products/AccountImportModal';
import { ProductPlansModal } from '@/components/features/admin/products/ProductPlansModal';

export default function AdminProductsPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [selectedProductId, setSelectedProductId] = React.useState<string | null>(null);
    const [isImportOpen, setIsImportOpen] = React.useState(false);
    const [isPlansOpen, setIsPlansOpen] = React.useState(false);
    const [expandedRows, setExpandedRows] = React.useState<Set<string>>(new Set());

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
        queryKey: ['admin-products'],
        queryFn: () => productsApi.getAdminProducts({ limit: 100 }), // Fetch all for now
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

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this product?')) {
            deleteMutation.mutate(id);
        }
    };

    if (isLoading) return <div>Loading products...</div>;

    // Handle double-wrapped data
    const products = Array.isArray(data) ? data :
        Array.isArray((data as any)?.data) ? (data as any).data :
            (Array.isArray((data as any)?.data?.data) ? (data as any).data.data : []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-medium">Product Management</h3>
                    <p className="text-sm text-muted-foreground">
                        Manage your inventory and services.
                    </p>
                </div>
                <Button onClick={() => router.push('/admin/products/create')}>
                    <Plus className="mr-2 h-4 w-4" /> Add Product
                </Button>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>SKU</TableHead>
                            <TableHead>Product Name</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products.map((product: any) => (
                            <React.Fragment key={product.id}>
                                <TableRow className={expandedRows.has(product.id) ? "bg-muted/50" : ""}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            {product.children && product.children.length > 0 && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6 p-0"
                                                    onClick={() => toggleRow(product.id)}
                                                >
                                                    {expandedRows.has(product.id) ? (
                                                        <ChevronDown className="h-4 w-4" />
                                                    ) : (
                                                        <ChevronRight className="h-4 w-4" />
                                                    )}
                                                </Button>
                                            )}
                                            {product.sku}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span>{product.name}</span>
                                            <div className="flex gap-2 mt-1">
                                                {/* Show Plan Count */}
                                                {(product._count?.children || 0) > 0 && (
                                                    <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                                        {product._count.children} Plans
                                                    </Badge>
                                                )}
                                                {/* Show Active Orders Count */}
                                                {(product._count?.orderItems || 0) > 0 && (
                                                    <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                                                        {product._count.orderItems} Active Orders
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </TableCell>

                                    <TableCell>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}</TableCell>
                                    <TableCell>
                                        <Badge variant={product.status === 'SOLD' ? 'secondary' : 'default'}>
                                            {product.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <span className="sr-only">Open menu</span>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => router.push(`/admin/products/edit/${product.id}`)}>Edit Product</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => {
                                                    setSelectedProductId(product.id);
                                                    setIsImportOpen(true);
                                                }}>Import Accounts</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => {
                                                    setSelectedProductId(product.id);
                                                    setIsPlansOpen(true);
                                                }}>Manage Plans (Variants)</DropdownMenuItem>
                                                <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(product.id)}>Delete Product</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                                {/* Nested Row for Plans */}
                                {expandedRows.has(product.id) && product.children && product.children.length > 0 && (
                                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                                        <TableCell colSpan={5} className="p-0">
                                            <div className="p-4 pl-12">
                                                <div className="rounded-md border bg-background">
                                                    <Table>
                                                        <TableHeader>
                                                            <TableRow>
                                                                <TableHead className="w-[150px]">Plan Type</TableHead>
                                                                <TableHead>Plan Name (VI/EN)</TableHead>
                                                                <TableHead>Price</TableHead>
                                                                <TableHead className="text-right">Actions</TableHead>
                                                            </TableRow>
                                                        </TableHeader>
                                                        <TableBody>
                                                            {product.children.map((plan: any) => (
                                                                <TableRow key={plan.id}>
                                                                    <TableCell className="font-medium text-xs">{plan.planType}</TableCell>
                                                                    <TableCell>
                                                                        <div className="flex flex-col text-sm">
                                                                            <span>{plan.planNameVi}</span>
                                                                            <span className="text-xs text-muted-foreground">{plan.planNameEn}</span>
                                                                        </div>
                                                                        {(plan._count?.orderItems || 0) > 0 && (
                                                                            <Badge variant="outline" className="ml-2 text-[10px] h-5 bg-amber-50 text-amber-700 border-amber-200">
                                                                                {plan._count.orderItems} Orders
                                                                            </Badge>
                                                                        )}
                                                                    </TableCell>
                                                                    <TableCell>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(plan.price)}</TableCell>
                                                                    <TableCell className="text-right">
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            className="h-6 text-xs"
                                                                            onClick={() => {
                                                                                setSelectedProductId(product.id);
                                                                                setIsPlansOpen(true);
                                                                            }}
                                                                        >
                                                                            Edit
                                                                        </Button>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </React.Fragment>
                        ))}
                        {products.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-4">No products found.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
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
