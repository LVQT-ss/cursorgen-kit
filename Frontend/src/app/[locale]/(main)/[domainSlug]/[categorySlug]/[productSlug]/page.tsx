import { Metadata } from 'next';
import { ProductDetailClient } from './ProductDetailClient';

const API_BASE_URL =
      process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001/api/v1';

interface Props {
      params: Promise<{ locale: string; domainSlug: string; categorySlug: string; productSlug: string }>;
}

// Helper: fetch product data server-side for SEO
async function fetchProductForSEO(slug: string) {
      try {
            const res = await fetch(`${API_BASE_URL}/products/slug/${slug}`, {
                  next: { revalidate: 300 }, // ISR: revalidate every 5 minutes
            });
            if (!res.ok) return null;
            const json = await res.json();
            return json?.data || json;
      } catch {
            return null;
      }
}

// ====== generateMetadata for SEO ======
export async function generateMetadata({ params }: Props): Promise<Metadata> {
      const { locale, productSlug, domainSlug, categorySlug } = await params;
      const product = await fetchProductForSEO(productSlug);

      if (!product) {
            return { title: 'Product Not Found - DailyAcc247' };
      }

      const name = locale === 'vi'
            ? (product.nameVi || product.name || product.nameEn)
            : (product.nameEn || product.name || product.nameVi);
      const description = locale === 'vi'
            ? (product.metaDescVi || product.descriptionVi || product.descriptionEn || '')
            : (product.metaDescEn || product.descriptionEn || product.descriptionVi || '');
      const title = locale === 'vi'
            ? (product.metaTitleVi || `${name} - Mua ngay tại DailyAcc247`)
            : (product.metaTitleEn || `${name} - Buy at DailyAcc247`);
      const slug = locale === 'vi' ? (product.slugVi || productSlug) : (product.slugEn || productSlug);
      const url = `https://dailyacc247.com/${locale}/${domainSlug}/${categorySlug}/${slug}`;
      const image = product.thumbnail || product.images?.[0];

      return {
            title,
            description: description.substring(0, 160),
            alternates: {
                  canonical: url,
                  languages: {
                        vi: url.replace(`/${locale}/`, '/vi/'),
                        en: url.replace(`/${locale}/`, '/en/'),
                  },
            },
            openGraph: {
                  title,
                  description: description.substring(0, 200),
                  url,
                  type: 'website',
                  images: image ? [{ url: image, width: 600, height: 400, alt: name }] : [],
                  siteName: 'DailyAcc247',
                  locale: locale === 'vi' ? 'vi_VN' : 'en_US',
            },
            twitter: {
                  card: 'summary_large_image',
                  title,
                  description: description.substring(0, 200),
                  images: image ? [image] : [],
            },
      };
}

// ====== Page Component (Server) ======
export default async function ProductDetailPage({ params }: Props) {
      const { productSlug, locale, domainSlug, categorySlug } = await params;

      // Prefetch product data for SSR (shared with generateMetadata via fetch cache)
      const product = await fetchProductForSEO(productSlug);

      return (
            <>
                  {/* JSON-LD Structured Data for SEO */}
                  {product && (() => {
                        const productName = locale === 'vi' ? (product.nameVi || product.name) : (product.nameEn || product.name);
                        const productDesc = locale === 'vi'
                              ? (product.descriptionVi || product.descriptionEn || '')
                              : (product.descriptionEn || product.descriptionVi || '');
                        const productUrl = `https://dailyacc247.com/${locale}/${domainSlug}/${categorySlug}/${productSlug}`;
                        const categoryName = locale === 'vi'
                              ? (product.category?.nameVi || product.category?.nameEn || categorySlug)
                              : (product.category?.nameEn || product.category?.nameVi || categorySlug);

                        const schemaGraph: any[] = [
                              // BreadcrumbList schema
                              {
                                    '@type': 'BreadcrumbList',
                                    itemListElement: [
                                          {
                                                '@type': 'ListItem',
                                                position: 1,
                                                name: locale === 'vi' ? 'Trang chủ' : 'Home',
                                                item: `https://dailyacc247.com/${locale}`,
                                          },
                                          {
                                                '@type': 'ListItem',
                                                position: 2,
                                                name: categoryName,
                                                item: `https://dailyacc247.com/${locale}/${domainSlug}/${categorySlug}`,
                                          },
                                          {
                                                '@type': 'ListItem',
                                                position: 3,
                                                name: productName,
                                          },
                                    ],
                              },
                              // Product schema
                              {
                                    '@type': 'Product',
                                    name: productName,
                                    description: productDesc,
                                    image: product.thumbnail || product.images?.[0],
                                    sku: product.sku,
                                    brand: { '@type': 'Brand', 'name': 'DailyAcc247' },
                                    category: categoryName,
                                    offers: {
                                          '@type': 'Offer',
                                          price: product.price,
                                          priceCurrency: product.currency || 'VND',
                                          availability: product.stockCount > 0
                                                ? 'https://schema.org/InStock'
                                                : 'https://schema.org/OutOfStock',
                                          url: productUrl,
                                          seller: { '@type': 'Organization', name: 'DailyAcc247' },
                                    },
                                    ...(product.gameInfo?.metacriticScore && {
                                          aggregateRating: {
                                                '@type': 'AggregateRating',
                                                ratingValue: Math.round(product.gameInfo.metacriticScore / 20),
                                                bestRating: 5,
                                                ratingCount: (product.gameInfo.positiveReviews || 0) + (product.gameInfo.negativeReviews || 0),
                                          },
                                    }),
                              },
                        ];

                        return (
                              <script
                                    type="application/ld+json"
                                    dangerouslySetInnerHTML={{
                                          __html: JSON.stringify({
                                                '@context': 'https://schema.org',
                                                '@graph': schemaGraph,
                                          }),
                                    }}
                              />
                        );
                  })()}

                  {/* Client-side interactive content */}
                  <ProductDetailClient
                        productSlug={productSlug}
                        initialProduct={product}
                  />
            </>
      );
}
