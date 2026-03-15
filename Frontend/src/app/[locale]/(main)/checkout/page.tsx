import { CheckoutForm } from '@/components/features/checkout/CheckoutForm';

const pageTexts = {
    vi: {
        title: 'Thanh toán',
        metaTitle: 'Thanh toán | KeyHay',
        metaDesc: 'Hoàn tất đơn hàng an toàn',
    },
    en: {
        title: 'Checkout',
        metaTitle: 'Checkout | KeyHay',
        metaDesc: 'Complete your purchase securely',
    },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = pageTexts[locale as 'vi' | 'en'] || pageTexts.en;
    return {
        title: t.metaTitle,
        description: t.metaDesc,
    };
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = pageTexts[locale as 'vi' | 'en'] || pageTexts.en;

    return (
        <div className="container py-8">
            <h1 className="text-3xl font-bold mb-8">{t.title}</h1>
            <CheckoutForm />
        </div>
    );
}
