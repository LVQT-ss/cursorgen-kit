'use client';

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Wallet } from 'lucide-react';

interface Props {
    value: string;
    onChange: (value: string) => void;
    locale?: 'vi' | 'en';
}

const methodTexts = {
    vi: {
        walletName: 'Ví DailyAcc',
        walletDesc: 'Thanh toán bằng số dư tài khoản',
    },
    en: {
        walletName: 'DailyAcc Wallet',
        walletDesc: 'Pay with your account balance',
    },
};

export function PaymentMethodSelector({ value, onChange, locale = 'en' }: Props) {
    const t = methodTexts[locale] || methodTexts.en;
    const methods = [
        {
            id: 'WALLET',
            name: t.walletName,
            description: t.walletDesc,
            icon: <Wallet className="h-6 w-6" />,
        },
    ];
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
