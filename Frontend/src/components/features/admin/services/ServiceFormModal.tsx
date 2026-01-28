
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { adminServicesApi, CreateServiceDto } from '@/lib/api/admin/services.api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface Props {
    open: boolean;
    onClose: () => void;
    service?: any;
}

export function ServiceFormModal({ open, onClose, service }: Props) {
    const queryClient = useQueryClient();
    const { register, handleSubmit, reset, setValue, watch } = useForm<CreateServiceDto>();

    useEffect(() => {
        if (service) {
            reset({
                nameVi: service.nameVi,
                nameEn: service.nameEn,
                slugVi: service.slugVi,
                slugEn: service.slugEn,
                gameCode: service.gameCode,
                inputType: service.inputType,
                image: service.image,
                pricingOptions: service.pricingOptions, // This might be object, need to handle if textarea expects string
            });
        } else {
            reset({
                inputType: 'UID_ONLY',
                pricingOptions: [],
            });
        }
    }, [service, reset]);

    const mutation = useMutation({
        mutationFn: (data: CreateServiceDto) => {
            if (service) {
                return adminServicesApi.update(service.id, data);
            }
            return adminServicesApi.create(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-services'] });
            toast.success(service ? 'Service updated' : 'Service created');
            onClose();
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Something went wrong');
        }
    });

    const onSubmit = (data: any) => {
        // Parse pricingOptions if it comes from textarea as string
        if (typeof data.pricingOptions === 'string') {
            try {
                data.pricingOptions = JSON.parse(data.pricingOptions);
            } catch (e) {
                toast.error('Invalid JSON in Pricing Options');
                return;
            }
        }
        console.log('Submitting data:', data);
        mutation.mutate(data);
    };

    const onError = (errors: any) => {
        console.error('Form errors:', errors);
        toast.error('Please check the form for errors');
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{service ? 'Edit Service' : 'Create New Service'}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Name (VI)</Label>
                            <Input {...register('nameVi', { required: 'Name VI is required' })} placeholder="Nạp Game ABC" />
                            {/* Error display */}
                        </div>
                        <div className="space-y-2">
                            <Label>Name (EN)</Label>
                            <Input {...register('nameEn', { required: 'Name EN is required' })} placeholder="Topup Game ABC" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Slug (VI)</Label>
                            <Input {...register('slugVi', { required: 'Slug VI is required' })} placeholder="nap-game-abc" />
                        </div>
                        <div className="space-y-2">
                            <Label>Slug (EN)</Label>
                            <Input {...register('slugEn', { required: 'Slug EN is required' })} placeholder="topup-game-abc" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Game Code</Label>
                            <Input {...register('gameCode', { required: 'Game Code is required' })} placeholder="ABC" />
                        </div>
                        <div className="space-y-2">
                            <Label>Input Type</Label>
                            <Select
                                onValueChange={(val: any) => setValue('inputType', val)}
                                defaultValue={service?.inputType || 'UID_ONLY'}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="UID_ONLY">UID Only</SelectItem>
                                    <SelectItem value="CREDENTIALS">Credentials (User/Pass)</SelectItem>
                                    <SelectItem value="LINK_ONLY">Link Only</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Image URL (Optional)</Label>
                        <Input {...register('image')} placeholder="https://..." />
                    </div>

                    <div className="space-y-2">
                        <Label>Parameters / Packages (JSON)</Label>
                        <Textarea
                            {...register('pricingOptions', { required: 'Pricing Options are required' })}
                            className="font-mono text-xs min-h-[150px]"
                            placeholder='[{"points": 100, "price": 20000, "name": "100 Points"}]'
                            defaultValue={service?.pricingOptions ? JSON.stringify(service.pricingOptions, null, 2) : '[]'}
                            onChange={(e) => setValue('pricingOptions', e.target.value as any)}
                        />
                        <p className="text-[10px] text-muted-foreground">Define packages as a JSON array.</p>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={mutation.isPending}>
                            {mutation.isPending ? 'Saving...' : 'Save Service'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
