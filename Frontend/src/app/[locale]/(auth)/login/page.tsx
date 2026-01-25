import { AuthLayout } from '@/components/features/auth/AuthLayout';
import { LoginForm } from '@/components/features/auth/LoginForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Đăng nhập | DailyAcc247',
    description: 'Đăng nhập vào tài khoản DailyAcc247',
};

import { useTranslations } from 'next-intl';

export default function LoginPage() {
    const t = useTranslations('Auth');
    return (
        <AuthLayout title={t('loginTitle')}>
            <LoginForm />
        </AuthLayout>
    );
}
