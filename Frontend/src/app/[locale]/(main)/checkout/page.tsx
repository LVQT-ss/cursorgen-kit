import { CheckoutForm } from '@/components/features/checkout/CheckoutForm';

export const metadata = {
    title: 'Checkout | DailyAcc247',
    description: 'Complete your purchase securely',
};

export default function CheckoutPage() {
    return (
        <div className="container py-8">
            <h1 className="text-3xl font-bold mb-8">Checkout</h1>
            <CheckoutForm />
        </div>
    );
}
