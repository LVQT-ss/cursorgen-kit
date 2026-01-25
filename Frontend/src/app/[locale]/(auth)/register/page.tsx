import { AuthLayout } from '@/components/features/auth/AuthLayout';
import { RegisterForm } from '@/components/features/auth/RegisterForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Đăng ký | DailyAcc247',
    description: 'Tạo tài khoản mới tại DailyAcc247',
};

export default function RegisterPage() {
    return (
        <AuthLayout title="Đăng ký tài khoản">
            <RegisterForm />
        </AuthLayout>
    );
}
