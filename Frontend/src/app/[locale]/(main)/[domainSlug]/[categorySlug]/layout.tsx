import { Metadata } from 'next';

const API_BASE_URL =
      process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001/api/v1';

interface Props {
      params: Promise<{ locale: string; domainSlug: string; categorySlug: string }>;
      children: React.ReactNode;
}

async function fetchCategoryForSEO(slug: string) {
      try {
            const res = await fetch(`${API_BASE_URL}/categories/slug/${slug}`, {
                  next: { revalidate: 600 }, // ISR: revalidate every 10 minutes
            });
            if (!res.ok) return null;
            const json = await res.json();
            return json?.data || json;
      } catch {
            return null;
      }
}

// ====== generateMetadata for Category SEO ======
export async function generateMetadata({ params }: Props): Promise<Metadata> {
      const { locale, domainSlug, categorySlug } = await params;
      const category = await fetchCategoryForSEO(categorySlug);

      if (!category) {
            return { title: 'Category Not Found - DailyAcc247' };
      }

      const name = locale === 'vi'
            ? (category.nameVi || category.nameEn || category.name)
            : (category.nameEn || category.nameVi || category.name);
      const description = locale === 'vi'
            ? (category.descriptionVi || category.descriptionEn || `Mua ${name} giá rẻ, uy tín tại DailyAcc247. Giao hàng tự động, hỗ trợ 24/7.`)
            : (category.descriptionEn || category.descriptionVi || `Buy ${name} at the best price on DailyAcc247. Instant delivery, 24/7 support.`);
      const title = locale === 'vi'
            ? `${name} - Mua giá rẻ tại DailyAcc247`
            : `${name} - Buy at DailyAcc247`;
      const url = `https://dailyacc247.com/${locale}/${domainSlug}/${categorySlug}`;
      const image = category.image || category.thumbnail;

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

export default function CategoryLayout({ children }: Props) {
      return <>{children}</>;
}
