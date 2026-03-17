'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import { ArrowLeft, Calendar, Clock, User, Tag } from 'lucide-react';
import Header from '@/components/blog/Header';
import Footer from '@/components/blog/Footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  category?: string;
  tags?: string[];
  readTime: number;
  createdAt: string;
  author?: { name: string; email: string };
}

export default function PostDetailPage() {
  const params = useParams();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.slug) {
      api
        .getPostBySlug(params.slug as string)
        .then(setPost)
        .catch(() => setError('Post not found'))
        .finally(() => setLoading(false));
    }
  }, [params.slug]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <div className="flex flex-1 items-center justify-center">
          <div className="neo-card animate-pulse bg-gray-100 p-12">
            <div className="mb-4 h-8 w-64 bg-gray-200" />
            <div className="h-4 w-96 bg-gray-200" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="neo-card max-w-md p-12 text-center">
            <div className="mb-4 text-6xl">😵</div>
            <h1 className="mb-4 text-2xl font-black">Post Not Found</h1>
            <p className="mb-6 text-gray-600">
              The tutorial you&apos;re looking for doesn&apos;t exist.
            </p>
            <Link href="/blog">
              <Button>
                <ArrowLeft size={16} /> Back to Tutorials
              </Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* Post Header */}
      <section className="border-b-3 border-neo-black bg-white">
        <div className="mx-auto max-w-4xl px-6 py-10">
          <Link
            href="/blog"
            className="mb-6 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-neo-pink transition-colors hover:text-neo-black"
          >
            <ArrowLeft size={14} /> Back to Tutorials
          </Link>

          <div className="mb-4 flex flex-wrap gap-2">
            {post.category && (
              <Badge variant="default">{post.category}</Badge>
            )}
            {post.tags?.map((tag) => (
              <Badge key={tag} variant="outline">
                <Tag size={10} className="mr-1" />
                {tag}
              </Badge>
            ))}
          </div>

          <h1
            className="mb-6 text-3xl font-black leading-tight tracking-tight md:text-5xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mb-6 text-lg text-gray-600">{post.excerpt}</p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            {post.author?.name && (
              <span className="flex items-center gap-1.5 font-semibold">
                <div className="flex h-7 w-7 items-center justify-center border-2 border-neo-black bg-neo-blue text-xs font-bold text-neo-black">
                  {post.author.name.charAt(0)}
                </div>
                {post.author.name}
              </span>
            )}
            <span className="flex items-center gap-1 font-semibold">
              <Calendar size={14} />
              {new Date(post.createdAt).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
            <span className="flex items-center gap-1 font-semibold">
              <Clock size={14} />
              {post.readTime} min read
            </span>
          </div>
        </div>
      </section>

      {/* Cover Image */}
      {post.coverImage && (
        <section className="border-b-3 border-neo-black">
          <div className="mx-auto max-w-4xl">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full object-cover"
              style={{ maxHeight: '400px' }}
            />
          </div>
        </section>
      )}

      {/* Post Content */}
      <section className="mx-auto w-full max-w-4xl px-6 py-12">
        <article className="tutorial-content">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight, rehypeRaw]}
          >
            {post.content}
          </ReactMarkdown>
        </article>
      </section>

      {/* Post Footer */}
      <section className="border-t-3 border-neo-black bg-neo-yellow/20">
        <div className="mx-auto max-w-4xl px-6 py-10 text-center">
          <h3 className="mb-4 text-xl font-bold">Enjoyed this tutorial?</h3>
          <p className="mb-6 text-gray-600">
            Check out more tutorials and keep learning!
          </p>
          <Link href="/blog">
            <Button size="lg">
              More Tutorials <ArrowLeft size={16} className="rotate-180" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
