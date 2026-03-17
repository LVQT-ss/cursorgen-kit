import { Zap, Github, Twitter } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t-3 border-neo-black bg-neo-black text-white">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center border-2 border-white bg-neo-pink">
                <Zap className="h-4 w-4 text-neo-black" strokeWidth={3} />
              </div>
              <span
                className="text-xl font-extrabold"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                NEO<span className="text-neo-pink">BLOG</span>
              </span>
            </div>
            <p className="text-sm text-gray-400">
              A tutorial blog with bold neo-brutalism design. Learn web
              development through step-by-step guides.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-neo-yellow">
              Links
            </h3>
            <nav className="flex flex-col gap-2">
              <Link
                href="/"
                className="text-sm text-gray-400 transition-colors hover:text-neo-pink"
              >
                Home
              </Link>
              <Link
                href="/blog"
                className="text-sm text-gray-400 transition-colors hover:text-neo-pink"
              >
                All Tutorials
              </Link>
              <Link
                href="/admin"
                className="text-sm text-gray-400 transition-colors hover:text-neo-pink"
              >
                Admin Panel
              </Link>
            </nav>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-neo-yellow">
              Connect
            </h3>
            <div className="flex gap-3">
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center border-2 border-white bg-transparent transition-colors hover:bg-neo-pink hover:text-neo-black"
              >
                <Github size={18} />
              </a>
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center border-2 border-white bg-transparent transition-colors hover:bg-neo-blue hover:text-neo-black"
              >
                <Twitter size={18} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-700 pt-6 text-center text-xs text-gray-500">
          &copy; {new Date().getFullYear()} NeoBlog. Built with Next.js &amp;
          NestJS. Styled with Neo-Brutalism.
        </div>
      </div>
    </footer>
  );
}
