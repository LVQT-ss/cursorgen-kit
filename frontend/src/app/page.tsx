'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Code, Sparkles, Zap } from 'lucide-react';
import Header from '@/components/blog/Header';
import Footer from '@/components/blog/Footer';
import PostCard from '@/components/blog/PostCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getPosts(1, 6)
      .then((res) => setPosts(res.data || []))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b-3 border-neo-black bg-neo-yellow">
        <div className="absolute inset-0 opacity-5">
          <div
            className="h-full w-full"
            style={{
              backgroundImage: `repeating-linear-gradient(
                0deg,
                transparent,
                transparent 40px,
                var(--color-neo-black) 40px,
                var(--color-neo-black) 41px
              ),
              repeating-linear-gradient(
                90deg,
                transparent,
                transparent 40px,
                var(--color-neo-black) 40px,
                var(--color-neo-black) 41px
              )`,
            }}
          />
        </div>

        <div className="relative mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="max-w-3xl">
            <Badge variant="default" className="mb-6 text-sm">
              <Sparkles size={14} className="mr-1" /> Tutorial Blog
            </Badge>

            <h1
              className="mb-6 text-5xl font-black leading-[1.1] tracking-tight text-neo-black md:text-7xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Learn to
              <span className="relative mx-3 inline-block">
                <span className="relative z-10">Code</span>
                <span className="absolute bottom-1 left-0 z-0 h-4 w-full bg-neo-pink md:h-5" />
              </span>
              with
              <br />
              Bold Style
            </h1>

            <p className="mb-8 max-w-xl text-lg font-medium leading-relaxed text-neo-black/70">
              Step-by-step tutorials on web development, delivered with the
              unapologetic boldness of neo-brutalism design. No fluff, just
              code.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/blog">
                <Button size="lg">
                  <BookOpen size={18} />
                  Browse Tutorials
                </Button>
              </Link>
              <Link href="/admin">
                <Button variant="outline" size="lg">
                  <Code size={18} />
                  Admin Panel
                </Button>
              </Link>
            </div>
          </div>

          <div className="absolute -right-10 top-10 hidden rotate-12 lg:block">
            <div className="neo-card bg-neo-pink p-6">
              <Zap size={60} strokeWidth={3} className="text-neo-black" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-b-3 border-neo-black bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 md:grid-cols-3">
          {[
            {
              icon: Code,
              title: 'Code Examples',
              desc: 'Every tutorial includes working code snippets you can copy and use.',
              color: 'bg-neo-blue',
            },
            {
              icon: BookOpen,
              title: 'Step by Step',
              desc: 'Follow along at your own pace with clear, sequential instructions.',
              color: 'bg-neo-pink',
            },
            {
              icon: Zap,
              title: 'Modern Stack',
              desc: 'Learn the latest tools: React, Next.js, TypeScript, and more.',
              color: 'bg-neo-yellow',
            },
          ].map((feature, i) => (
            <div
              key={feature.title}
              className={`flex items-start gap-4 p-8 ${i < 2 ? 'border-b-3 md:border-b-0 md:border-r-3' : ''} border-neo-black`}
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center border-3 border-neo-black ${feature.color} shadow-[3px_3px_0px_var(--color-neo-black)]`}
              >
                <feature.icon size={22} strokeWidth={3} />
              </div>
              <div>
                <h3 className="mb-1 text-lg font-extrabold">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Posts */}
      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <Badge variant="secondary" className="mb-3">
              Latest
            </Badge>
            <h2
              className="text-3xl font-black tracking-tight md:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Recent Tutorials
            </h2>
          </div>
          <Link href="/blog">
            <Button variant="outline" size="sm">
              View All <ArrowRight size={14} />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="neo-card animate-pulse bg-gray-100 p-8"
              >
                <div className="mb-4 h-6 w-3/4 bg-gray-200" />
                <div className="mb-2 h-4 w-full bg-gray-200" />
                <div className="h-4 w-1/2 bg-gray-200" />
              </div>
            ))}
          </div>
        ) : posts.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {posts.slice(0, 1).map((post) => (
              <div key={post.id} className="md:col-span-2">
                <PostCard post={post} featured />
              </div>
            ))}
            {posts.slice(1).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="neo-card p-12 text-center">
            <div className="mb-4 text-6xl">📝</div>
            <h3 className="mb-2 text-xl font-bold">No tutorials yet</h3>
            <p className="mb-6 text-gray-600">
              Be the first to create a tutorial post!
            </p>
            <Link href="/admin">
              <Button>
                Go to Admin <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
