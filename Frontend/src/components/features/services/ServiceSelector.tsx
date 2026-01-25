'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import type { TopupService } from '@/types';

interface Props {
    services: TopupService[];
}

export function ServiceSelector({ services }: Props) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {services.map((service) => (
                <Link key={service.id} href={`/topup/${service.slug}`}>
                    <Card className="hover:border-primary transition-colors cursor-pointer h-full">
                        <CardContent className="flex flex-col items-center justify-center p-6 text-center space-y-4">
                            <div className="relative w-16 h-16">
                                {/* Placeholder for icon if image load fails or is missing, using first letter */}
                                <div className="flex items-center justify-center w-full h-full bg-primary/10 rounded-full text-2xl font-bold text-primary">
                                    {service.name.charAt(0)}
                                </div>
                            </div>
                            <span className="font-medium line-clamp-2">{service.name}</span>
                        </CardContent>
                    </Card>
                </Link>
            ))}
        </div>
    );
}
