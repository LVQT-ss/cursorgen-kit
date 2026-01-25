import { MetadataRoute } from 'next';
import { productsApi } from '@/lib/api/products.api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://dailyacc247.com'; // Replace with actual domain

    // Get dynamic products
    let products: any[] = [];
    try {
        const response = await productsApi.getProducts({ limit: 100 });
        products = response?.data || [];
        if (!Array.isArray(products)) {
            console.error('Sitemap: getProducts returned non-array data:', products);
            products = [];
        }
    } catch (error) {
        console.error('Sitemap: Failed to fetch products:', error);
        products = [];
    }

    const productUrls = products.map((product) => ({
        url: `${baseUrl}/accounts/${product.slug}`,
        lastModified: new Date(product.createdAt),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }));

    // Static routes
    const routes = [
        '',
        '/accounts',
        '/topup',
        '/skins',
        '/login',
        '/register',
    ].map((route) => ({
        url: `${baseUrl}${route}`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 1,
    }));

    return [...routes, ...productUrls];
}
