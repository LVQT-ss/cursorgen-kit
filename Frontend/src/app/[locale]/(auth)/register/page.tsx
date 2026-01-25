import { AuthLayout } from '@/components/features/auth/AuthLayout';
import { RegisterForm } from '@/components/features/auth/RegisterForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Đăng ký | DailyAcc247',
    description: 'Tạo tài khoản mới tại DailyAcc247',
};

import { useTranslations } from 'next-intl';

export default function RegisterPage() {
    const t = useTranslations('Auth');
    return (
        <AuthLayout title={t('registerTitle')}>
            <RegisterForm />
        </AuthLayout>
    );
}
