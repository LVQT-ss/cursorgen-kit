'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  LogOut,
  LayoutDashboard,
  FileText,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { api } from '@/lib/api';

interface Post {
  id: number;
  title: string;
  slug: string;
  published: boolean;
  category?: string;
  createdAt: string;
  readTime: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) {
      router.push('/admin/login');
      return;
    }
    if (userData) setUser(JSON.parse(userData));
    fetchPosts();
  }, [router]);

  const fetchPosts = async () => {
    try {
      const res = await api.getAdminPosts(1, 50);
      setPosts(res.data || []);
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      router.push('/admin/login');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.deletePost(id);
      setPosts(posts.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleTogglePublish = async (post: Post) => {
    try {
      await api.updatePost(post.id, { published: !post.published });
      setPosts(
        posts.map((p) =>
          p.id === post.id ? { ...p, published: !p.published } : p,
        ),
      );
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/admin/login');
  };

  const publishedCount = posts.filter((p) => p.published).length;
  const draftCount = posts.filter((p) => !p.published).length;

  return (
    <div className="min-h-screen bg-neo-bg">
      {/* Admin Header */}
      <header className="border-b-3 border-neo-black bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 no-underline">
              <div className="flex h-9 w-9 items-center justify-center border-3 border-neo-black bg-neo-pink shadow-[2px_2px_0px_var(--color-neo-black)]">
                <Zap className="h-4 w-4 text-neo-black" strokeWidth={3} />
              </div>
              <span className="text-xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>
                NEO<span className="text-neo-pink">BLOG</span>
              </span>
            </Link>
            <Badge variant="secondary">Admin</Badge>
          </div>

          <div className="flex items-center gap-4">
            {user && (
              <span className="hidden text-sm font-semibold md:block">
                {user.name || user.email}
              </span>
            )}
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut size={16} />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <Card className="hover:translate-x-0 hover:translate-y-0 hover:shadow-[6px_6px_0px_var(--color-neo-black)]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Total Posts
                  </p>
                  <p className="mt-1 text-3xl font-black">{posts.length}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center border-3 border-neo-black bg-neo-yellow shadow-[3px_3px_0px_var(--color-neo-black)]">
                  <FileText size={22} strokeWidth={3} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:translate-x-0 hover:translate-y-0 hover:shadow-[6px_6px_0px_var(--color-neo-black)]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Published
                  </p>
                  <p className="mt-1 text-3xl font-black text-neo-green">
                    {publishedCount}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center border-3 border-neo-black bg-neo-green shadow-[3px_3px_0px_var(--color-neo-black)]">
                  <Eye size={22} strokeWidth={3} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:translate-x-0 hover:translate-y-0 hover:shadow-[6px_6px_0px_var(--color-neo-black)]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Drafts
                  </p>
                  <p className="mt-1 text-3xl font-black text-neo-orange">
                    {draftCount}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center border-3 border-neo-black bg-neo-orange shadow-[3px_3px_0px_var(--color-neo-black)]">
                  <EyeOff size={22} strokeWidth={3} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="mb-6 flex items-center justify-between">
          <h2
            className="text-2xl font-black"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            All Posts
          </h2>
          <Link href="/admin/posts/new">
            <Button>
              <Plus size={16} /> New Post
            </Button>
          </Link>
        </div>

        {/* Posts List */}
        {loading ? (
          <Card>
            <CardContent className="p-8">
              <div className="animate-pulse space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="h-6 w-6 bg-gray-200" />
                    <div className="h-6 flex-1 bg-gray-200" />
                    <div className="h-6 w-20 bg-gray-200" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : posts.length > 0 ? (
          <Card>
            <div className="divide-y-2 divide-neo-black">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-neo-yellow/10"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="truncate text-base font-bold">
                        {post.title}
                      </h3>
                      {post.published ? (
                        <Badge variant="green" className="shrink-0">
                          Published
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="shrink-0">
                          Draft
                        </Badge>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                      {post.category && <span>{post.category}</span>}
                      <span>
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                      <span>{post.readTime} min read</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleTogglePublish(post)}
                      title={post.published ? 'Unpublish' : 'Publish'}
                    >
                      {post.published ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </Button>
                    <Link href={`/admin/posts/${post.id}/edit`}>
                      <Button variant="ghost" size="icon">
                        <Edit size={16} />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(post.id)}
                      className="hover:bg-neo-red/20 hover:text-neo-red"
                    >
                      <Trash2 size={16} />
                    </Button>
                    <Link href={`/blog/${post.slug}`} target="_blank">
                      <Button variant="ghost" size="icon">
                        <Eye size={16} />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="mb-4 text-6xl">✍️</div>
              <h3 className="mb-2 text-xl font-bold">No posts yet</h3>
              <p className="mb-6 text-gray-600">
                Create your first tutorial post!
              </p>
              <Link href="/admin/posts/new">
                <Button>
                  <Plus size={16} /> Create First Post
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
