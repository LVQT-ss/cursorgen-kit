'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { productsApi } from '@/lib/api/products.api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, Loader2 } from 'lucide-react';
import { Product } from '@/types';

interface ProductPlansModalProps {
    productId: string | null;
    isOpen: boolean;
    onClose: () => void;
}

export function ProductPlansModal({ productId, isOpen, onClose }: ProductPlansModalProps) {
    const queryClient = useQueryClient();

    // Form State
    const [planType, setPlanType] = useState('');
    const [planNameVi, setPlanNameVi] = useState('');
    const [planNameEn, setPlanNameEn] = useState('');
    const [price, setPrice] = useState('');

    // Fetch Parent Product to get Category & Base Info
    const { data: parentProduct } = useQuery({
        queryKey: ['product', productId],
        queryFn: async () => {
            const res = await productsApi.getProductById(productId!);
            return (res as any).data || res;
        },
        enabled: !!productId && isOpen,
    });

    // Fetch Existing Plans
    const { data: plans, isLoading: isLoadingPlans } = useQuery({
        queryKey: ['product-plans', productId],
        queryFn: async () => {
            if (!productId) return [];
            const res = await productsApi.getProductPlans(productId);
            return (res as any).data || res; // Handle potential wrapping variation
        },
        enabled: !!productId && isOpen,
    });

    // Create Plan Mutation
    const createMutation = useMutation({
        mutationFn: async () => {
            if (!parentProduct || !productId) return;

            // Construct DTO for child product (plan)
            const productData = {
                nameVi: `${parentProduct.name} - ${planNameVi}`,
                nameEn: `${parentProduct.name} - ${planNameEn}`,
                // Note: Ideally backend should handle name concatenation if we just send plan details, 
                // but using createProduct endpoint requires full product data.
                // Alternatively, we could create a specialized backend endpoint for addPlanToProduct.
                // For now, mimicking createProductWithPlans logic:
                categoryId: parentProduct.categoryId,
                type: parentProduct.type,
                price: Number(price),
                planType: planType,
                planNameVi: planNameVi,
                planNameEn: planNameEn,
                planPrice: Number(price),
                parentProductId: productId,
                status: 'ACTIVE',
                // Inherit other fields if necessary
                descriptionVi: `Plan: ${planNameVi}`,
                descriptionEn: `Plan: ${planNameEn}`,
            };

            return productsApi.createProduct(productData);
        },
        onSuccess: () => {
            toast.success('Plan created successfully');
            queryClient.invalidateQueries({ queryKey: ['product-plans', productId] });
            // Reset form
            setPlanType('');
            setPlanNameVi('');
            setPlanNameEn('');
            setPrice('');
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || 'Failed to create plan');
        }
    });

    // Delete Plan Mutation
    const deleteMutation = useMutation({
        mutationFn: productsApi.deleteProduct,
        onSuccess: () => {
            toast.success('Plan deleted');
            queryClient.invalidateQueries({ queryKey: ['product-plans', productId] });
        },
        onError: () => {
            toast.error('Failed to delete plan');
        }
    });

    const handleCreate = () => {
        if (!planType || !planNameVi || !planNameEn || !price) {
            toast.error('Please fill all fields');
            return;
        }
        createMutation.mutate();
    };

    if (!isOpen) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[700px]">
                <DialogHeader>
                    <DialogTitle>Manage Plans</DialogTitle>
                    <DialogDescription>
                        Add or remove subscription plans for this product.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Existing Plans List */}
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Name (VI)</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoadingPlans ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center">Loading...</TableCell>
                                    </TableRow>
                                ) : plans && plans.length > 0 ? (
                                    plans.map((plan: any) => (
                                        <TableRow key={plan.id}>
                                            <TableCell>{plan.planType}</TableCell>
                                            <TableCell>{plan.planNameVi}</TableCell>
                                            <TableCell>
                                                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(plan.price)}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-destructive"
                                                    onClick={() => {
                                                        if (confirm('Delete this plan?')) deleteMutation.mutate(plan.id);
                                                    }}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-muted-foreground">
                                            No plans found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Add New Plan Form */}
                    <div className="grid gap-4 rounded-lg border p-4 bg-muted/50">
                        <h4 className="font-medium text-sm">Add New Plan</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label>Plan Type (Code)</Label>
                                <Input
                                    placeholder="e.g. 1_MONTH"
                                    value={planType}
                                    onChange={(e) => setPlanType(e.target.value.toUpperCase())}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Price (VND)</Label>
                                <Input
                                    type="number"
                                    placeholder="e.g. 50000"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Name (Vietnamese)</Label>
                                <Input
                                    placeholder="e.g. 1 Tháng"
                                    value={planNameVi}
                                    onChange={(e) => setPlanNameVi(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Name (English)</Label>
                                <Input
                                    placeholder="e.g. 1 Month"
                                    value={planNameEn}
                                    onChange={(e) => setPlanNameEn(e.target.value)}
                                />
                            </div>
                        </div>
                        <Button onClick={handleCreate} disabled={createMutation.isPending} className="w-full mt-2">
                            {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Create Plan
                        </Button>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
