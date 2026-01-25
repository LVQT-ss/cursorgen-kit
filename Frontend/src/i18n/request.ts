import { notFound } from 'next/navigation';
import { getRequestConfig } from 'next-intl/server';

// Can be imported from a shared config
const locales = ['vi', 'en'];

export default getRequestConfig(async ({ requestLocale }) => {
    let locale = await requestLocale;
    console.log('[i18n/request] Requesting locale:', locale);

    // Validate that the incoming `locale` parameter is valid
    if (!locale || !locales.includes(locale as any)) {
        console.warn('[i18n/request] Invalid/Missing locale, defaulting to vi:', locale);
        locale = 'vi'; // Fallback instead of 404ing immediately to debug
    }

    try {
        const messages = (await import(`../messages/${locale}.json`)).default;
        console.log('[i18n/request] Loaded messages for:', locale);
        return {
            locale: locale as string,
            messages
        };
    } catch (error) {
        console.error('[i18n/request] Failed to load messages for:', locale, error);
        throw error;
    }
});
