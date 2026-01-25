'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '@/stores/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LoginSchema, type LoginFormData } from '@/lib/utils/validation';
import { useRouter } from 'next/navigation';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { toast } from 'sonner';
import { ApiErrorResponse } from '@/types';
import axios from 'axios';
import Link from 'next/link';

import { useTranslations } from 'next-intl';

export function LoginForm() {
    const t = useTranslations('Auth');
    const { login, isLoading } = useAuthStore();
    const router = useRouter();

    const form = useForm<LoginFormData>({
        resolver: zodResolver(LoginSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });

    const onSubmit = async (data: LoginFormData) => {
        try {
            await login(data.email, data.password);
            toast.success('Đăng nhập thành công');
            router.push('/');
        } catch (error: any) {
            if (axios.isAxiosError(error)) {
                const response_error = error.response?.data as ApiErrorResponse;
                if (response_error?.errors) {
                    response_error.errors.forEach((err) => {
                        form.setError(err.field as any, { message: err.message });
                    });
                } else {
                    toast.error(response_error?.message || 'Đăng nhập thất bại');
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
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                            <div className="flex items-center justify-between">
                                <FormLabel>{t('passwordLabel')}</FormLabel>
                                <Link
                                    href="/reset-password"
                                    className="text-xs text-primary hover:underline"
                                >
                                    {t('forgotPassword')}
                                </Link>
                            </div>
                            <FormControl>
                                <Input type="password" placeholder="••••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? '...' : t('loginButton')}
                </Button>

                <div className="text-center text-sm">
                    {t('noAccount')}{' '}
                    <Link href="/register" className="font-medium text-primary hover:underline">
                        {t('registerLink')}
                    </Link>
                </div>
            </form>
        </Form>
    );
}
