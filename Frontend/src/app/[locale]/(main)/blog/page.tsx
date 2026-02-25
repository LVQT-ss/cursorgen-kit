import { blogApi } from '@/lib/api/blog.api';
import { BlogListContent } from './BlogListContent';
import { Metadata } from 'next';

export const revalidate = 3600; // 1 hour

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dailyacc247.com';

type Props = {
    params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const isVi = locale === 'vi';
    const altLocale = isVi ? 'en' : 'vi';

    const title = isVi
        ? 'Tin tức & Hướng dẫn | DailyAcc247'
        : 'News & Guides | DailyAcc247';
    const description = isVi
        ? 'Tin tức mới nhất, hướng dẫn nạp tiền, mua tài khoản game và sử dụng dịch vụ tại DailyAcc247.'
        : 'Latest news, top-up guides, game account purchasing tips and service tutorials at DailyAcc247.';

    return {
        title,
        description,
        alternates: {
            canonical: `${SITE_URL}/${locale}/blog`,
            languages: {
                [altLocale]: `${SITE_URL}/${altLocale}/blog`,
            },
        },
        openGraph: {
            title,
            description,
            url: `${SITE_URL}/${locale}/blog`,
            siteName: 'DailyAcc247',
            type: 'website',
            locale: isVi ? 'vi_VN' : 'en_US',
        },
        twitter: {
            card: 'summary',
            title,
            description,
        },
    };
}

export default async function BlogPage() {
    let initialPosts: any[] = [];
    let initialCategories: any[] = [];

    try {
        const [postsRes, catsRes] = await Promise.all([
            blogApi.getPosts({ page: 1, limit: 12 }),
            blogApi.getCategories(),
        ]);

        if (postsRes?.data?.data) {
            initialPosts = postsRes.data.data;
        } else if (postsRes?.data && Array.isArray(postsRes.data)) {
            initialPosts = postsRes.data;
        }

        const catData = (catsRes as any)?.data || catsRes;
        initialCategories = Array.isArray(catData) ? catData : (catData?.data || []);
    } catch (error) {
        console.error('[ISR] Failed to fetch blog data:', error);
    }

    return <BlogListContent initialPosts={initialPosts} initialCategories={initialCategories} />;
}
