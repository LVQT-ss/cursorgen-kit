'use client';

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

export function LanguageToggle() {
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();

    const toggleLanguage = () => {
        const newLocale = locale === 'en' ? 'vi' : 'en';

        // Replace the locale in the current pathname
        const segments = pathname.split('/');
        segments[1] = newLocale; // The locale is always the first segment after /
        const newPath = segments.join('/');

        router.push(newPath);
    };

    return (
        <Button
            variant="ghost"
            size="sm"
            className="h-9 px-2 gap-1.5"
            onClick={toggleLanguage}
            title={locale === 'en' ? 'Chuyển sang Tiếng Việt' : 'Switch to English'}
        >
            <Globe className="h-4 w-4" />
            <span className="text-xs font-medium uppercase">{locale === 'en' ? 'VI' : 'EN'}</span>
        </Button>
    );
}
