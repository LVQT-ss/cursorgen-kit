'use client';

import { BlogEditorForm } from '@/components/admin/blog/BlogEditorForm';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { adminBlogApi } from '@/lib/api/admin/blog.api';

export default function EditBlogPostPage() {
    const params = useParams();
    const id = params.id as string;

    const { data, isLoading, error } = useQuery({
        queryKey: ['blog-post', id],
        queryFn: () => adminBlogApi.getPost(id),
        enabled: !!id
    });

    const post = data?.data;

    if (isLoading) return <div>Loading post...</div>;
    if (error || !post) return <div>Post not found</div>;

    return (
        <div className="space-y-6">
            <BlogEditorForm mode="EDIT" initialData={post} />
        </div>
    );
}
