import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/admin/', '/profile/', '/orders/', '/wallet/'],
        },
        sitemap: 'https://dailyacc247.com/sitemap.xml',
    };
}
