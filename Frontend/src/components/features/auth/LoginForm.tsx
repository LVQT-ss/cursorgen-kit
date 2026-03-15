'use client';

import { useState, useEffect } from 'react';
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
import { Eye, EyeOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { GoogleLogin } from '@react-oauth/google';

export function LoginForm() {
    const t = useTranslations('Auth');
    const { login, googleLogin, isLoading, isAuthenticated } = useAuthStore();
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            router.replace('/');
        }
    }, [isAuthenticated, router]);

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
                const status = error.response?.status;

                // Handle field-level validation errors
                if (response_error?.errors) {
                    response_error.errors.forEach((err) => {
                        form.setError(err.field as any, { message: err.message });
                    });
                } else {
                    // Handle specific error messages
                    let errorMessage = response_error?.message || 'Đăng nhập thất bại';

                    // Translate common error messages to Vietnamese
                    if (errorMessage === 'Invalid credentials' || status === 401) {
                        errorMessage = 'Email hoặc mật khẩu không đúng';
                    } else if (errorMessage === 'User not found') {
                        errorMessage = 'Tài khoản không tồn tại';
                    } else if (errorMessage === 'Account is disabled') {
                        errorMessage = 'Tài khoản đã bị vô hiệu hóa';
                    } else if (errorMessage.includes('Google login')) {
                        errorMessage = 'Tài khoản này sử dụng đăng nhập Google. Vui lòng dùng nút Google bên dưới.';
                    }

                    toast.error(errorMessage);
                }
            } else {
                toast.error('Có lỗi xảy ra, vui lòng thử lại');
            }
        }
    };

    const handleGoogleSuccess = async (credentialResponse: any) => {
        try {
            await googleLogin(credentialResponse.credential);
            toast.success('Đăng nhập Google thành công');
            router.push('/');
        } catch (error: any) {
            if (axios.isAxiosError(error)) {
                const message = error.response?.data?.message || 'Đăng nhập Google thất bại';
                toast.error(message);
            } else {
                toast.error('Có lỗi xảy ra khi đăng nhập Google');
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
                                <div className="relative">
                                    <Input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        {...field}
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                                        ) : (
                                            <Eye className="h-4 w-4 text-muted-foreground" />
                                        )}
                                    </Button>
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? '...' : t('loginButton')}
                </Button>

                {/* Divider */}
                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                            {t('orContinueWith') || 'Hoặc'}
                        </span>
                    </div>
                </div>

                {/* Google Sign-In Button */}
                <div className="flex justify-center" id="google-login-button">
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => toast.error('Google Sign-In failed')}
                        theme="outline"
                        size="large"
                        width="100%"
                        text="signin_with"
                        shape="rectangular"
                    />
                </div>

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
