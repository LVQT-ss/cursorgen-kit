'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import type { TopupService } from '@/types';
import { useLocale } from 'next-intl';

interface Props {
    services: TopupService[];
    basePath?: string;
}

export function ServiceSelector({ services, basePath }: Props) {
    const locale = useLocale();

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {services.map((service) => {
                const name = locale === 'vi' ? service.nameVi : service.nameEn;
                const slug = locale === 'vi' ? service.slugVi : service.slugEn;
                // Fallback to legacy or first non-empty
                const displayName = name || service.name || 'Unknown';
                const displaySlug = slug || service.slug || '#';

                return (
                    <Link key={service.id} href={`${basePath || '/topup'}/${displaySlug}`}>
                        <Card className="hover:border-primary transition-colors cursor-pointer h-full">
                            <CardContent className="flex flex-col items-center justify-center p-6 text-center space-y-4">
                                <div className="relative w-16 h-16">
                                    {/* Using service.image from backend if available, layout uses placeholder logic */}
                                    {service.image ? (
                                        <Image
                                            src={service.image}
                                            alt={displayName}
                                            fill
                                            className="object-contain"
                                        />
                                    ) : (
                                        <div className="flex items-center justify-center w-full h-full bg-primary/10 rounded-full text-2xl font-bold text-primary">
                                            {displayName.charAt(0) || '?'}
                                        </div>
                                    )}
                                </div>
                                <span className="font-medium line-clamp-2">{displayName}</span>
                            </CardContent>
                        </Card>
                    </Link>
                );
            })}
        </div>
    );
}
