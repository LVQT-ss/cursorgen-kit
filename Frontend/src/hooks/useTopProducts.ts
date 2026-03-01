import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

/**
 * Hook to get top-selling products from IndexedDB, filtered by domain code and/or category slug.
 * Zero API calls - 100% client-side from cached sync data.
 *
 * Uses a join between products and categories tables for reliable domain filtering,
 * since the embedded category.domainType might not always be present on cached products.
 *
 * @param domainCode - Domain type code ('ACCOUNT', 'SERVICE', etc.) or null for all domains
 * @param limit - Max products to return (default 10)
 * @param categorySlug - Optional category slugEn to filter within a domain (e.g. 'reroll-accounts')
 */
export function useTopProducts(domainCode: string | null, limit: number = 10, categorySlug?: string) {
    const products = useLiveQuery(async () => {
        if (!db) return [];

        // Load both products and categories to enable reliable domain filtering
        const [allProducts, allCategories] = await Promise.all([
            db.products.toArray(),
            db.categories.toArray(),
        ]);

        // Build categoryId -> domainType.code map and categoryId -> slug map from categories table
        const categoryDomainMap = new Map<string, string>();
        const categorySlugMap = new Map<string, string[]>(); // slug -> [categoryId, ...childIds]
        for (const cat of allCategories) {
            const code = (cat as any).domainType?.code;
            if (code) {
                categoryDomainMap.set(cat.id, code);
            }
            // Map slugEn and slugVi to category id for slug-based filtering
            const slugEn = (cat as any).slugEn || cat.slug;
            const slugVi = (cat as any).slugVi;
            if (slugEn) {
                if (!categorySlugMap.has(slugEn)) categorySlugMap.set(slugEn, []);
                categorySlugMap.get(slugEn)!.push(cat.id);
            }
            if (slugVi && slugVi !== slugEn) {
                if (!categorySlugMap.has(slugVi)) categorySlugMap.set(slugVi, []);
                categorySlugMap.get(slugVi)!.push(cat.id);
            }
        }

        // Also include child categories for the matched slug
        // (e.g. 'reroll-accounts' parent -> include all children)
        if (categorySlug) {
            const parentIds = categorySlugMap.get(categorySlug) || [];
            for (const cat of allCategories) {
                if (cat.parentId && parentIds.includes(cat.parentId) && !parentIds.includes(cat.id)) {
                    parentIds.push(cat.id);
                }
            }
        }

        // Filter out child products (plans) - backend sync already filters parentProductId: null,
        // but extra safety for any edge cases
        let results = allProducts.filter(p => !p.parentProductId);

        // Filter by category slug (more specific) or domain code (broader)
        if (categorySlug) {
            const matchedCatIds = categorySlugMap.get(categorySlug) || [];
            if (matchedCatIds.length > 0) {
                const catIdSet = new Set(matchedCatIds);
                results = results.filter(p => catIdSet.has(p.categoryId));
            } else {
                results = []; // No matching category found
            }
        } else if (domainCode) {
            results = results.filter(p => {
                // Try embedded category first (fastest), then fallback to map lookup
                const embeddedCode = p.category?.domainType?.code;
                if (embeddedCode) return embeddedCode === domainCode;
                return categoryDomainMap.get(p.categoryId) === domainCode;
            });
        }

        // Sort: soldCount DESC -> viewCount DESC -> createdAt DESC (fallback)
        results.sort((a, b) => {
            const aSold = a.soldCount || 0;
            const bSold = b.soldCount || 0;
            if (bSold !== aSold) return bSold - aSold;

            const aView = a.viewCount || 0;
            const bView = b.viewCount || 0;
            if (bView !== aView) return bView - aView;

            return new Date(b.createdAt || b.cachedAt || 0).getTime() - new Date(a.createdAt || a.cachedAt || 0).getTime();
        });

        // Limit
        results = results.slice(0, limit);

        // Map names (Vietnamese preference, same pattern as useCachedProducts)
        return results.map(p => ({
            ...p,
            name: p.nameVi || p.nameEn || p.name,
            slug: p.slugVi || p.slugEn || p.slug,
            thumbnail: p.thumbnail || '/images/product-placeholder.png',
        }));
    }, [domainCode, limit, categorySlug]);

    return {
        data: products || [],
        isLoading: !products,
    };
}
