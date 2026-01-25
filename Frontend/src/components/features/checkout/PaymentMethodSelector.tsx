'use client';

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { CreditCard, Wallet, QrCode } from 'lucide-react';

interface Props {
    value: string;
    onChange: (value: string) => void;
}

const methods = [
    {
        id: 'PAYOS',
        name: 'PayOS (VietQR)',
        description: 'Instant Bank Transfer via QR Code',
        icon: <QrCode className="h-6 w-6" />,
    },
    {
        id: 'PAYPAL',
        name: 'PayPal',
        description: 'Visa, Mastercard, PayPal Balance',
        icon: <CreditCard className="h-6 w-6" />,
    },
    {
        id: 'WALLET',
        name: 'DailyAcc Wallet',
        description: 'Pay with your account balance',
        icon: <Wallet className="h-6 w-6" />,
    },
];

export function PaymentMethodSelector({ value, onChange }: Props) {
    return (
        <RadioGroup value={value} onValueChange={onChange} className="grid gap-4">
            {methods.map((method) => (
                <Label
                    key={method.id}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border p-4 hover:bg-accent ${value === method.id ? 'border-primary bg-accent' : ''
                        }`}
                >
                    <div className="flex items-center gap-4">
                        <RadioGroupItem value={method.id} id={method.id} />
                        <div className="flex items-center gap-4">
                            {method.icon}
                            <div>
                                <div className="font-semibold">{method.name}</div>
                                <div className="text-sm text-muted-foreground">{method.description}</div>
                            </div>
                        </div>
                    </div>
                </Label>
            ))}
        </RadioGroup>
    );
}
