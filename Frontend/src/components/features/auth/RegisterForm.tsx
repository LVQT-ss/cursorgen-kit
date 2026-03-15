'use client';


import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '@/stores/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RegisterSchema, type RegisterFormData } from '@/lib/utils/validation';
import { useRouter } from 'next/navigation';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { toast } from 'sonner';
import { ApiErrorResponse } from '@/types';
import axios from 'axios';
import Link from 'next/link';

export function RegisterForm() {
    const t = useTranslations('Auth');
    const { register, isLoading, isAuthenticated } = useAuthStore();
    const router = useRouter();

    useEffect(() => {
        if (isAuthenticated) {
            router.replace('/');
        }
    }, [isAuthenticated, router]);

    const form = useForm<RegisterFormData>({
        resolver: zodResolver(RegisterSchema),
        defaultValues: {
            email: '',
            password: '',
            fullName: '',
            phone: '',
        },
    });

    const onSubmit = async (data: RegisterFormData) => {
        try {
            await register(data);
            toast.success('Đăng ký thành công');
            router.push('/login');
        } catch (error: any) {
            if (axios.isAxiosError(error)) {
                const response_error = error.response?.data as ApiErrorResponse;
                if (response_error?.errors) {
                    response_error.errors.forEach((err) => {
                        form.setError(err.field as any, { message: err.message });
                    });
                } else {
                    toast.error(response_error?.message || 'Đăng ký thất bại');
                }
            } else {
                toast.error('Có lỗi xảy ra, vui lòng thử lại');
            }
        }
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{t('fullNameLabel')}</FormLabel>
                            <FormControl>
                                <Input placeholder="Nguyễn Văn A" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{t('emailLabel')}</FormLabel>
                            <FormControl>
                                <Input placeholder="name@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{t('phoneLabel')}</FormLabel>
                            <FormControl>
                                <Input placeholder="0912345678" {...field} />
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
                            <FormLabel>{t('passwordLabel')}</FormLabel>
                            <FormControl>
                                <Input type="password" placeholder="••••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? '...' : t('registerButton')}
                </Button>

                <div className="text-center text-sm">
                    {t('haveAccount')}{' '}
                    <Link href="/login" className="font-medium text-primary hover:underline">
                        {t('loginLink')}
                    </Link>
                </div>
            </form>
        </Form>
    );
}
