'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card } from '@/components/ui/card';
// import { useCartStore } from '@/stores/cart.store'; // Removed Cart for direct API
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { servicesApi } from '@/lib/api/services.api';
import type { TopupService, TopupPackage } from '@/types';
import { toast } from 'sonner';
import { useLocale } from 'next-intl';
import { useAuthStore } from '@/stores/auth.store';

const baseSchema = z.object({
    // Common fields if any
});

// Schemas for different input types
const credentialsSchema = baseSchema.extend({
    username: z.string().min(1, 'Username/ID is required'),
    password: z.string().min(1, 'Password is required'),
    note: z.string().optional(),
});

const linkSchema = baseSchema.extend({
    link: z.string().url('Must be a valid URL'),
    note: z.string().optional(),
});

const uidSchema = baseSchema.extend({
    uid: z.string().min(1, 'UID is required'),
    server: z.string().optional(),
});

const defaultSchema = baseSchema.extend({
    input: z.string().optional(),
    note: z.string().optional(),
});

interface Props {
    service: TopupService;
}

export function TopupForm({ service }: Props) {
    const locale = useLocale();
    const queryClient = useQueryClient();
    const serviceName = locale === 'vi' ? service.nameVi : service.nameEn;
    const [selectedPackage, setSelectedPackage] = useState<TopupPackage | null>(null);

    // Determine Schema based on InputType
    const inputType = service.inputType || 'UID_ONLY';
    let schema: any = uidSchema;
    if (inputType === 'CREDENTIALS') schema = credentialsSchema;
    else if (inputType === 'LINK_ONLY') schema = linkSchema;
    else if (inputType === 'UID_ONLY') schema = uidSchema;
    else schema = defaultSchema;

    const form = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            username: '',
            password: '',
            link: '',
            uid: '',
            server: '',
            note: '',
            input: '',
        },
    });

    const mutation = useMutation({
        mutationFn: servicesApi.createTopup,
        onSuccess: () => {
            toast.success('Service request submitted! Wallet balance deducted.');
            form.reset();
            setSelectedPackage(null);
            // Refresh wallet balance & stats immediately
            queryClient.invalidateQueries({ queryKey: ['wallet'] });
            queryClient.invalidateQueries({ queryKey: ['wallet-stats'] });
            // Also refresh auth store so header balance updates
            useAuthStore.getState().refreshUser();
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || 'Failed to submit request');
        }
    });

    const onSubmit = (data: any) => {
        if (!selectedPackage) {
            toast.error('Please select a package');
            return;
        }

        const payload: any = {
            serviceId: service.id,
            topupAmount: Number(selectedPackage.name.replace(/\D/g, '')) || 1, // Default to 1 if not parseable
            price: selectedPackage.price
        };

        // Map fields based on InputType
        if (inputType === 'CREDENTIALS') {
            payload.gameUsername = data.username;
            payload.gamePassword = data.password;
            payload.userNote = data.note; // Mapping generic note if needed
        } else if (inputType === 'LINK_ONLY') {
            payload.facebookLink = data.link;
            payload.userNote = data.note;
        } else if (inputType === 'UID_ONLY') {
            payload.targetUid = data.uid;
            payload.gameServer = data.server;
        } else {
            payload.userNote = data.input;
        }

        mutation.mutate(payload);
    };

    const formatPrice = (price: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    return (
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
            <div className="space-y-8">
                {/* 1. Input Info */}
                <Card className="p-6">
                    <h3 className="font-semibold mb-4 text-lg">1. Enter Information</h3>
                    <Form {...form}>
                        <form className="grid gap-4 sm:grid-cols-2">
                            {/* Render Fields based on InputType */}

                            {inputType === 'CREDENTIALS' && (
                                <>
                                    <FormField
                                        control={form.control}
                                        name="username"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Username / ID</FormLabel>
                                                <FormControl><Input placeholder="Login Username" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Password</FormLabel>
                                                <FormControl><Input type="password" placeholder="Login Password" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="note"
                                        render={({ field }) => (
                                            <FormItem className="sm:col-span-2">
                                                <FormLabel>Note (Rank, Current Level, etc.)</FormLabel>
                                                <FormControl><Input placeholder="Optional note for admin" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </>
                            )}

                            {inputType === 'LINK_ONLY' && (
                                <>
                                    <FormField
                                        control={form.control}
                                        name="link"
                                        render={({ field }) => (
                                            <FormItem className="sm:col-span-2">
                                                <FormLabel>URL / Link</FormLabel>
                                                <FormControl><Input placeholder="https://facebook.com/..." {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="note"
                                        render={({ field }) => (
                                            <FormItem className="sm:col-span-2">
                                                <FormLabel>Note</FormLabel>
                                                <FormControl><Input placeholder="Instructions..." {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </>
                            )}

                            {inputType === 'UID_ONLY' && (
                                <>
                                    <FormField
                                        control={form.control}
                                        name="uid"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Player ID (UID)</FormLabel>
                                                <FormControl><Input placeholder="12345678" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="server"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Server (Optional)</FormLabel>
                                                <FormControl><Input placeholder="Asia, NA..." {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </>
                            )}
                        </form>
                    </Form>
                </Card>

                {/* 2. Select Package */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">2. Select Package</h3>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                        {service.pricingOptions.map((pkg) => (
                            <div
                                key={pkg.id}
                                onClick={() => setSelectedPackage(pkg)}
                                className={`relative cursor-pointer rounded-lg border p-4 transition-all hover:border-primary ${selectedPackage?.id === pkg.id
                                    ? 'border-2 border-primary bg-primary/5 ring-2 ring-primary/20'
                                    : 'bg-card'
                                    }`}
                            >
                                <div className="font-medium">{pkg.name}</div>
                                <div className="text-primary font-bold mt-2">{formatPrice(pkg.price)}</div>
                                {pkg.bonus && (
                                    <div className="absolute top-2 right-2 text-xs bg-yellow-500 text-black px-1.5 py-0.5 rounded font-bold">
                                        {pkg.bonus}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Summary / Action */}
            <div className="space-y-4">
                <Card className="p-6 sticky top-20">
                    <h3 className="font-semibold mb-4 text-lg">Summary</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Service</span>
                            <span className="font-medium">{serviceName}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Package</span>
                            <span className="font-medium">{selectedPackage?.name || '-'}</span>
                        </div>

                        {/* Dynamic Summary Fields */}
                        {inputType === 'CREDENTIALS' && (
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Account</span>
                                <span className="font-medium truncate max-w-[150px]">{form.watch('username') || '-'}</span>
                            </div>
                        )}
                        {inputType === 'LINK_ONLY' && (
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Link</span>
                                <span className="font-medium truncate max-w-[150px]">{form.watch('link') || '-'}</span>
                            </div>
                        )}
                        {inputType === 'UID_ONLY' && (
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">UID</span>
                                <span className="font-medium truncate max-w-[150px]">{form.watch('uid') || '-'}</span>
                            </div>
                        )}

                        <div className="border-t pt-4 flex justify-between items-center">
                            <span className="font-bold">Total</span>
                            <span className="text-xl font-bold text-primary">
                                {selectedPackage ? formatPrice(selectedPackage.price) : '0 ₫'}
                            </span>
                        </div>

                        <Button
                            className="w-full"
                            size="lg"
                            onClick={form.handleSubmit(onSubmit)}
                            disabled={!selectedPackage || mutation.isPending}
                        >
                            {mutation.isPending ? 'Submitting...' : 'Submit Request'}
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
