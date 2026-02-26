import { MetadataRoute } from 'next';
import { productsApi } from '@/lib/api/products.api';
import { blogApi } from '@/lib/api/blog.api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://dailyacc247.com'; // Replace with actual domain

    // Get dynamic products (include both Vi and En slugs)
    let products: any[] = [];
    try {
        const response = await productsApi.getProducts({ limit: 500 });
        products = response?.data || [];
        if (!Array.isArray(products)) {
            console.error('Sitemap: getProducts returned non-array data:', products);
            products = [];
        }
    } catch (error) {
        console.error('Sitemap: Failed to fetch products:', error);
        products = [];
    }

    // Get blog posts
    let blogPosts: any[] = [];
    try {
        const response = await blogApi.getPosts({ page: 1, limit: 100 });
        const data = response?.data;
        blogPosts = data?.data || (Array.isArray(data) ? data : []);
    } catch (error) {
        console.error('Sitemap: Failed to fetch blog posts:', error);
        blogPosts = [];
    }

    // Product URLs - both locales with proper slug
    const productUrls = products.flatMap((product) => {
        const slugVi = product.slugVi || product.slug;
        const slugEn = product.slugEn || product.slug;
        const domainSlugVi = product.category?.domainType?.slugVi || 'tai-khoan-game';
        const domainSlugEn = product.category?.domainType?.slugEn || 'game-accounts';
        const catSlugVi = product.category?.slugVi || 'game-steam';
        const catSlugEn = product.category?.slugEn || 'steam-games';
        const lastMod = new Date(product.updatedAt || product.createdAt);

        return [
            {
                url: `${baseUrl}/vi/${domainSlugVi}/${catSlugVi}/${slugVi}`,
                lastModified: lastMod,
                changeFrequency: 'weekly' as const,
                priority: 0.8,
            },
            {
                url: `${baseUrl}/en/${domainSlugEn}/${catSlugEn}/${slugEn}`,
                lastModified: lastMod,
                changeFrequency: 'weekly' as const,
                priority: 0.8,
            },
        ];
    });

    // Blog post URLs (both vi and en for each post)
    const blogUrls = blogPosts.flatMap((post) => [
        {
            url: `${baseUrl}/vi/blog/${post.slugVi}`,
            lastModified: new Date(post.updatedAt || post.publishedAt || post.createdAt),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        },
        {
            url: `${baseUrl}/en/blog/${post.slugEn}`,
            lastModified: new Date(post.updatedAt || post.publishedAt || post.createdAt),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        },
    ]);

    // Static routes (both locales)
    const staticPaths = ['', '/blog', '/skins', '/login', '/register'];
    const routes = staticPaths.flatMap((route) => [
        {
            url: `${baseUrl}/vi${route}`,
            lastModified: new Date(),
            changeFrequency: 'daily' as const,
            priority: route === '' ? 1 : 0.9,
        },
        {
            url: `${baseUrl}/en${route}`,
            lastModified: new Date(),
            changeFrequency: 'daily' as const,
            priority: route === '' ? 1 : 0.9,
        },
    ]);

    return [...routes, ...productUrls, ...blogUrls];
}
