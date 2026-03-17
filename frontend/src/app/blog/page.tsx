'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/blog/Header';
import Footer from '@/components/blog/Footer';
import PostCard from '@/components/blog/PostCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string;
  category?: string;
  tags?: string[];
  readTime: number;
  createdAt: string;
  author?: { name: string };
}

export default function BlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async (p: number, cat?: string) => {
    setLoading(true);
    try {
      const res = await api.getPosts(p, 9, cat || undefined);
      setPosts(res.data || []);
      setTotalPages(res.meta?.totalPages || 1);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(page, activeCategory);
  }, [page, activeCategory]);

  useEffect(() => {
    api
      .getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* Page Header */}
      <section className="border-b-3 border-neo-black bg-neo-blue/30">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <Badge variant="blue" className="mb-4">
            All Tutorials
          </Badge>
          <h1
            className="text-4xl font-black tracking-tight md:text-5xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Tutorials & Guides
          </h1>
          <p className="mt-3 max-w-xl text-lg text-gray-600">
            Explore our collection of step-by-step tutorials on web
            development.
          </p>
        </div>
      </section>

      {/* Category Filter */}
      {categories.length > 0 && (
        <section className="border-b-3 border-neo-black bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-6 py-4">
            <button
              onClick={() => {
                setActiveCategory('');
                setPage(1);
              }}
              className={`neo-btn px-4 py-1.5 text-xs ${!activeCategory ? 'bg-neo-pink' : 'bg-white'}`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setPage(1);
                }}
                className={`neo-btn px-4 py-1.5 text-xs ${activeCategory === cat ? 'bg-neo-pink' : 'bg-white'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Posts Grid */}
      <section className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="neo-card animate-pulse bg-gray-100 p-8">
                <div className="mb-4 h-6 w-3/4 bg-gray-200" />
                <div className="mb-2 h-4 w-full bg-gray-200" />
                <div className="h-4 w-1/2 bg-gray-200" />
              </div>
            ))}
          </div>
        ) : posts.length > 0 ? (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm font-bold">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="neo-card p-12 text-center">
            <div className="mb-4 text-6xl">🔍</div>
            <h3 className="mb-2 text-xl font-bold">No tutorials found</h3>
            <p className="text-gray-600">
              {activeCategory
                ? `No tutorials in "${activeCategory}" category yet.`
                : 'No tutorials have been published yet.'}
            </p>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
