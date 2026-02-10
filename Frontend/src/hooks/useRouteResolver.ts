'use client';

import { usePathname } from 'next/navigation';

/**
 * Hook to build dynamic URLs based on DomainType, Category, and Product slugs.
 * Auto-detects locale from pathname and uses the correct slug (Vi/En).
 */
export function useRouteResolver() {
      const pathname = usePathname();

      // Detect locale from pathname (e.g., /vi/... or /en/...)
      const locale = pathname?.startsWith('/vi') ? 'vi' : 'en';

      const getSlug = (item: any) => {
            if (!item) return '';
            return locale === 'vi'
                  ? (item.slugVi || item.slug || '')
                  : (item.slugEn || item.slug || '');
      };

      const getName = (item: any) => {
            if (!item) return '';
            return locale === 'vi'
                  ? (item.nameVi || item.name || '')
                  : (item.nameEn || item.name || '');
      };

      const getDescription = (item: any) => {
            if (!item) return '';
            return locale === 'vi'
                  ? (item.descriptionVi || item.description || '')
                  : (item.descriptionEn || item.description || '');
      };

      /** Build URL for a domain type listing page */
      const buildDomainUrl = (domainType: any) => {
            return `/${getSlug(domainType)}`;
      };

      /** Build URL for a category listing page */
      const buildCategoryUrl = (category: any, domainType: any) => {
            return `/${getSlug(domainType)}/${getSlug(category)}`;
      };

      /** Build URL for a product detail page */
      const buildProductUrl = (product: any, category: any, domainType: any) => {
            return `/${getSlug(domainType)}/${getSlug(category)}/${getSlug(product)}`;
      };

      return {
            locale,
            getSlug,
            getName,
            getDescription,
            buildDomainUrl,
            buildCategoryUrl,
            buildProductUrl,
      };
}
