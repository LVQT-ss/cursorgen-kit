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
import { useMutation } from '@tanstack/react-query';
import { servicesApi } from '@/lib/api/services.api';
import type { TopupService, TopupPackage } from '@/types';
import { toast } from 'sonner';
import { useLocale } from 'next-intl';

const topupSchema = z.object({
    userId: z.string().min(1, 'User ID is required'),
    password: z.string().min(1, 'Password is required'), // Added password field required by DTO
    server: z.string().optional(),
});

interface Props {
    service: TopupService;
}

export function TopupForm({ service }: Props) {
    const locale = useLocale();
    const serviceName = locale === 'vi' ? service.nameVi : service.nameEn;
    const [selectedPackage, setSelectedPackage] = useState<TopupPackage | null>(null);
    // const addItem = useCartStore((state) => state.addItem);

    const form = useForm<z.infer<typeof topupSchema>>({
        resolver: zodResolver(topupSchema),
        defaultValues: {
            userId: '',
            password: '',
            server: '',
        },
    });

    const mutation = useMutation({
        mutationFn: servicesApi.createTopup,
        onSuccess: () => {
            toast.success('Topup request submitted successfully!');
            form.reset();
            setSelectedPackage(null);
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || 'Failed to submit topup request');
        }
    });

    const onSubmit = (data: z.infer<typeof topupSchema>) => {
        if (!selectedPackage) {
            toast.error('Please select a package');
            return;
        }

        mutation.mutate({
            serviceId: service.id,
            gameUsername: data.userId,
            gamePassword: data.password,
            gameServer: data.server,
            topupAmount: Number(selectedPackage.name.replace(/\D/g, '')), // Basic parsing or need valid amount
            price: selectedPackage.price
        });
    };

    const formatPrice = (price: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    return (
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
            <div className="space-y-8">
                {/* 1. Account Info */}
                <Card className="p-6">
                    <h3 className="font-semibold mb-4 text-lg">1. Enter Account Info</h3>
                    <Form {...form}>
                        <form className="grid gap-4 sm:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="userId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>User ID / Username</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Enter your Game ID" {...field} />
                                        </FormControl>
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
                                        <FormControl>
                                            <Input type="password" placeholder="Game Account Password" {...field} />
                                        </FormControl>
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
                                        <FormControl>
                                            <Input placeholder="Asia, NA, etc." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </form>
                    </Form>
                </Card>

                {/* 2. Select Package */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">2. Select Topup Package</h3>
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
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Account</span>
                            <span className="font-medium truncate max-w-[150px]">{form.watch('userId') || '-'}</span>
                        </div>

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
                            {mutation.isPending ? 'Submitting...' : 'Top Up Now'}
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
