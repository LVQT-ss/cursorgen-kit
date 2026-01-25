import { blogApi } from '@/lib/api/blog.api';
import { BlogPostContent } from './BlogPostContent';
import { Metadata } from 'next';

export const revalidate = 604800; // 1 week

type Props = {
    params: Promise<{ slug: string }>
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    try {
        const res = await blogApi.getPostBySlug(slug);
        const post = res?.data;
        if (!post) return { title: 'Post Not Found' };

        return {
            title: post.titleEn || post.titleVi,
            description: post.excerptEn || post.excerptVi,
            openGraph: {
                images: post.thumbnail ? [post.thumbnail] : [],
            }
        };
    } catch {
        return { title: 'Blog Post' };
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
