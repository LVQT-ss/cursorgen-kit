'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogIn, Zap, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.login(email, password);
      localStorage.setItem('token', res.access_token);
      localStorage.setItem('user', JSON.stringify(res.user));
      router.push('/admin');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await api.seed();
      setError('');
      alert(
        `${res.message}. Default login: admin@neoblog.com / admin123`,
      );
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-neo-bg p-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 no-underline">
            <div className="flex h-12 w-12 items-center justify-center border-3 border-neo-black bg-neo-pink shadow-[4px_4px_0px_var(--color-neo-black)]">
              <Zap className="h-6 w-6 text-neo-black" strokeWidth={3} />
            </div>
            <span
              className="text-3xl font-extrabold text-neo-black"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              NEO<span className="text-neo-pink">BLOG</span>
            </span>
          </Link>
          <p className="mt-3 text-sm font-medium text-gray-500">
            Admin Panel Login
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-5">
              {error && (
                <div className="flex items-center gap-2 border-3 border-neo-black bg-neo-red/20 p-3 text-sm font-semibold text-neo-red">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@neoblog.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                <LogIn size={16} />
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 border-t-2 border-dashed border-gray-300 pt-4">
              <p className="mb-3 text-center text-xs text-gray-500">
                First time? Create a default admin account:
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={handleSeed}
                disabled={seeding}
              >
                {seeding ? 'Creating...' : 'Create Default Admin'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
