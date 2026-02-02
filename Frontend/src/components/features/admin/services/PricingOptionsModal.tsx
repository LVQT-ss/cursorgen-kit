'use client';

import { useState, useEffect } from 'react';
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
import { adminServicesApi } from '@/lib/api/admin/services.api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, Loader2, Plus, Edit } from 'lucide-react';

interface PricingOption {
    name?: string;
    nameVi?: string;
    nameEn?: string;
    amount?: number;
    bonus?: number;
    price: number;
}

interface PricingOptionsModalProps {
    service: any | null;
    isOpen: boolean;
    onClose: () => void;
}

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

export function PricingOptionsModal({ service, isOpen, onClose }: PricingOptionsModalProps) {
    const queryClient = useQueryClient();
    const [options, setOptions] = useState<PricingOption[]>([]);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);

    // Form state for new/edit option
    const [formData, setFormData] = useState<PricingOption>({
        name: '',
        nameVi: '',
        amount: 0,
        bonus: 0,
        price: 0,
    });

    // Load existing options when service changes
    useEffect(() => {
        if (service?.pricingOptions) {
            setOptions(Array.isArray(service.pricingOptions) ? service.pricingOptions : []);
        } else {
            setOptions([]);
        }
    }, [service]);

    // Save mutation
    const saveMutation = useMutation({
        mutationFn: async (newOptions: PricingOption[]) => {
            if (!service?.id) return;
            return adminServicesApi.update(service.id, { pricingOptions: newOptions });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-services'] });
            toast.success('Pricing options updated');
        },
        onError: () => toast.error('Failed to update pricing'),
    });

    const resetForm = () => {
        setFormData({ name: '', nameVi: '', amount: 0, bonus: 0, price: 0 });
        setEditingIndex(null);
    };

    const handleAddOption = () => {
        if (!formData.name && !formData.nameVi) {
            toast.error('Name is required');
            return;
        }
        if (!formData.price || formData.price <= 0) {
            toast.error('Price must be greater than 0');
            return;
        }

        const newOptions = [...options, { ...formData }];
        setOptions(newOptions);
        saveMutation.mutate(newOptions);
        resetForm();
    };

    const handleEditOption = (index: number) => {
        setFormData(options[index]);
        setEditingIndex(index);
    };

    const handleUpdateOption = () => {
        if (editingIndex === null) return;
        const newOptions = [...options];
        newOptions[editingIndex] = { ...formData };
        setOptions(newOptions);
        saveMutation.mutate(newOptions);
        resetForm();
    };

    const handleDeleteOption = (index: number) => {
        if (!confirm('Delete this pricing option?')) return;
        const newOptions = options.filter((_, i) => i !== index);
        setOptions(newOptions);
        saveMutation.mutate(newOptions);
    };

    if (!isOpen || !service) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[700px]">
                <DialogHeader>
                    <DialogTitle>Manage Pricing Options</DialogTitle>
                    <DialogDescription>
                        {service.nameVi || service.nameEn} - Add or edit pricing tiers
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Existing Options List */}
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Bonus</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead className="w-[100px]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {options.length > 0 ? (
                                    options.map((opt, index) => (
                                        <TableRow key={index} className={editingIndex === index ? 'bg-muted' : ''}>
                                            <TableCell className="font-medium">
                                                {opt.name || opt.nameVi || `Option ${index + 1}`}
                                            </TableCell>
                                            <TableCell>{opt.amount || '-'}</TableCell>
                                            <TableCell>
                                                {opt.bonus ? <span className="text-green-600">+{opt.bonus}</span> : '-'}
                                            </TableCell>
                                            <TableCell className="font-medium text-green-600">
                                                {formatCurrency(opt.price)}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-7 w-7"
                                                        onClick={() => handleEditOption(index)}
                                                    >
                                                        <Edit className="h-3 w-3" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-7 w-7 text-destructive"
                                                        onClick={() => handleDeleteOption(index)}
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center text-muted-foreground">
                                            No pricing options yet
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Add/Edit Form */}
                    <div className="grid gap-4 rounded-lg border p-4 bg-muted/50">
                        <h4 className="font-medium text-sm">
                            {editingIndex !== null ? 'Edit Option' : 'Add New Option'}
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label>Name</Label>
                                <Input
                                    placeholder="e.g. 100 Robux, 1000 Follow"
                                    value={formData.name || formData.nameVi || ''}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value, nameVi: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Price (VND) *</Label>
                                <Input
                                    type="number"
                                    placeholder="e.g. 50000"
                                    value={formData.price || ''}
                                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Amount (optional)</Label>
                                <Input
                                    type="number"
                                    placeholder="e.g. 100"
                                    value={formData.amount || ''}
                                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Bonus (optional)</Label>
                                <Input
                                    type="number"
                                    placeholder="e.g. 10"
                                    value={formData.bonus || ''}
                                    onChange={(e) => setFormData({ ...formData, bonus: Number(e.target.value) })}
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 mt-2">
                            {editingIndex !== null ? (
                                <>
                                    <Button onClick={handleUpdateOption} disabled={saveMutation.isPending} className="flex-1">
                                        {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Update Option
                                    </Button>
                                    <Button variant="outline" onClick={resetForm}>Cancel</Button>
                                </>
                            ) : (
                                <Button onClick={handleAddOption} disabled={saveMutation.isPending} className="w-full">
                                    {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    <Plus className="mr-2 h-4 w-4" />
                                    Add Option
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
