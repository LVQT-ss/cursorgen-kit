'use client';

import Link from 'next/link';
import { Menu, X, Zap } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b-3 border-neo-black bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <div className="flex h-10 w-10 items-center justify-center border-3 border-neo-black bg-neo-pink shadow-[3px_3px_0px_var(--color-neo-black)]">
            <Zap className="h-5 w-5 text-neo-black" strokeWidth={3} />
          </div>
          <span
            className="text-2xl font-extrabold tracking-tight text-neo-black"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            NEO<span className="text-neo-pink">BLOG</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/"
            className="text-sm font-bold uppercase tracking-wider text-neo-black transition-colors hover:text-neo-pink"
          >
            Home
          </Link>
          <Link
            href="/blog"
            className="text-sm font-bold uppercase tracking-wider text-neo-black transition-colors hover:text-neo-pink"
          >
            Tutorials
          </Link>
          <Link
            href="/admin"
            className="neo-btn bg-neo-yellow px-4 py-2 text-xs text-neo-black no-underline"
          >
            Admin
          </Link>
        </nav>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="neo-btn bg-white p-2 md:hidden"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t-3 border-neo-black bg-white px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-4">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="text-sm font-bold uppercase tracking-wider"
            >
              Home
            </Link>
            <Link
              href="/blog"
              onClick={() => setMenuOpen(false)}
              className="text-sm font-bold uppercase tracking-wider"
            >
              Tutorials
            </Link>
            <Link
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="neo-btn inline-block bg-neo-yellow px-4 py-2 text-center text-xs no-underline"
            >
              Admin
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
