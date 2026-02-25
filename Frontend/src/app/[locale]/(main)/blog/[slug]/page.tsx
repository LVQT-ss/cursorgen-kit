import { blogApi } from '@/lib/api/blog.api';
import { BlogPostContent } from './BlogPostContent';
import { Metadata } from 'next';

export const revalidate = 3600; // 1 hour for better SEO freshness

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dailyacc247.com';

type Props = {
    params: Promise<{ slug: string; locale: string }>
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug, locale } = await params;
    try {
        const res = await blogApi.getPostBySlug(slug);
        const post = res?.data;
        if (!post) return { title: 'Post Not Found' };

        const isVi = locale === 'vi';
        const title = isVi
            ? (post.metaTitleVi || post.titleVi)
            : (post.metaTitleEn || post.titleEn);
        const description = isVi
            ? (post.metaDescVi || post.excerptVi || post.titleVi)
            : (post.metaDescEn || post.excerptEn || post.titleEn);
        const canonicalUrl = `${SITE_URL}/${locale}/blog/${slug}`;
        const altLocale = isVi ? 'en' : 'vi';
        const altSlug = isVi ? post.slugEn : post.slugVi;

        return {
            title: `${title} | DailyAcc247`,
            description,
            alternates: {
                canonical: canonicalUrl,
                languages: {
                    [altLocale]: `${SITE_URL}/${altLocale}/blog/${altSlug}`,
                },
            },
            openGraph: {
                title,
                description,
                url: canonicalUrl,
                siteName: 'DailyAcc247',
                type: 'article',
                publishedTime: post.publishedAt || post.createdAt,
                modifiedTime: post.updatedAt,
                authors: [post.author?.fullName || 'DailyAcc247'],
                section: isVi ? post.category?.nameVi : post.category?.nameEn,
                images: post.thumbnail ? [{
                    url: post.thumbnail,
                    width: 1200,
                    height: 630,
                    alt: title,
                }] : [],
                locale: isVi ? 'vi_VN' : 'en_US',
            },
            twitter: {
                card: 'summary_large_image',
                title,
                description,
                images: post.thumbnail ? [post.thumbnail] : [],
            },
            robots: {
                index: true,
                follow: true,
            },
        };
    } catch {
        return { title: 'Blog Post | DailyAcc247' };
    }
}

export default async function BlogPostPage({ params }: Props) {
    const { slug } = await params;
    let initialPost = undefined;

    try {
        const res = await blogApi.getPostBySlug(slug);
        initialPost = res?.data || undefined;
    } catch (error) {
        console.error('[ISR] Failed to fetch blog post:', error);
    }

    return <BlogPostContent slug={slug} initialPost={initialPost} />;
}
