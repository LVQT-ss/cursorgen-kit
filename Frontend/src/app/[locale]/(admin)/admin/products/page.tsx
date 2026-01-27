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
import { Plus, MoreHorizontal } from 'lucide-react';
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
                            <TableRow key={product.id}>
                                <TableCell className="font-medium">{product.sku}</TableCell>
                                <TableCell>{product.name}</TableCell>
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
