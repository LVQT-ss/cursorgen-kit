'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import PostEditor from '@/components/admin/PostEditor';
import { api } from '@/lib/api';

export default function EditPostPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/admin/login');
      return;
    }

    if (params.id) {
      api
        .getPost(Number(params.id))
        .then(setPost)
        .catch(() => router.push('/admin'))
        .finally(() => setLoading(false));
    }
  }, [params.id, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neo-bg">
        <div className="neo-card animate-pulse bg-gray-100 p-12">
          <div className="mb-4 h-8 w-48 bg-gray-200" />
          <div className="h-4 w-32 bg-gray-200" />
        </div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <PostEditor
      mode="edit"
      initialData={{
        id: post.id,
        title: post.title,
        content: post.content,
        excerpt: post.excerpt || '',
        coverImage: post.coverImage || '',
        category: post.category || '',
        tags: post.tags || [],
        published: post.published,
      }}
    />
  );
}
