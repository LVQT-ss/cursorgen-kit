import { blogApi } from '@/lib/api/blog.api';
import { BlogListContent } from './BlogListContent';

export const revalidate = 604800; // 1 week

export const metadata = {
    title: 'Blog | DailyAcc247',
    description: 'Latest news and updates from DailyAcc247',
};

export default async function BlogPage() {
    let initialPosts: any[] = [];
    let initialMeta = null;

    try {
        const res = await blogApi.getPosts({ page: 1, limit: 10 });
        // Correctly handle unwrapping: res.data contains { data: [], meta: {} }
        if (res?.data?.data) {
            initialPosts = res.data.data;
            initialMeta = res.data.meta;
        } else if (res?.data && Array.isArray(res.data)) {
            // Fallback if structure is flat logic
            initialPosts = res.data;
        }
    } catch (error) {
        console.error('[ISR] Failed to fetch blog posts:', error);
    }

    return <BlogListContent initialPosts={initialPosts} initialMeta={initialMeta} />;
}
