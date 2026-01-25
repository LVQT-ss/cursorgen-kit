import { AuthLayout } from '@/components/features/auth/AuthLayout';
import { LoginForm } from '@/components/features/auth/LoginForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Đăng nhập | DailyAcc247',
    description: 'Đăng nhập vào tài khoản DailyAcc247',
};

export default function LoginPage() {
    return (
        <AuthLayout title="Đăng nhập">
            <LoginForm />
        </AuthLayout>
    );
}
