import Link from 'next/link';
import { Clock, ArrowRight, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface PostCardProps {
  post: {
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
  };
  featured?: boolean;
}

const categoryColors: Record<string, 'default' | 'secondary' | 'blue' | 'green'> = {
  'React': 'blue',
  'Next.js': 'default',
  'CSS': 'secondary',
  'JavaScript': 'green',
  'TypeScript': 'blue',
  'Node.js': 'green',
};

export default function PostCard({ post, featured }: PostCardProps) {
  const colorVariant = post.category
    ? categoryColors[post.category] || 'default'
    : 'default';

  const bgColors = [
    'bg-neo-pink/20',
    'bg-neo-yellow/30',
    'bg-neo-blue/20',
    'bg-neo-green/20',
    'bg-neo-purple/20',
  ];
  const bgColor = bgColors[post.id % bgColors.length];

  return (
    <Link href={`/blog/${post.slug}`} className="group block no-underline">
      <article
        className={`neo-card overflow-hidden ${featured ? 'md:flex' : ''}`}
      >
        <div
          className={`${featured ? 'md:w-1/2' : ''} relative ${bgColor} flex min-h-[200px] items-center justify-center border-b-3 border-neo-black ${featured ? 'md:border-b-0 md:border-r-3' : ''} overflow-hidden`}
        >
          {post.coverImage ? (
            <img
              src={post.coverImage}
              alt={post.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="p-8 text-center">
              <div className="text-6xl font-black opacity-20">
                {post.title.charAt(0)}
              </div>
            </div>
          )}
          {post.category && (
            <div className="absolute left-3 top-3">
              <Badge variant={colorVariant}>{post.category}</Badge>
            </div>
          )}
        </div>

        <div className={`${featured ? 'md:w-1/2' : ''} p-6`}>
          <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1 font-semibold">
              <Calendar size={12} />
              {new Date(post.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
            <span className="flex items-center gap-1 font-semibold">
              <Clock size={12} />
              {post.readTime} min read
            </span>
          </div>

          <h2
            className={`${featured ? 'text-2xl' : 'text-xl'} mb-3 font-extrabold leading-tight text-neo-black group-hover:text-neo-pink`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {post.title}
          </h2>

          {post.excerpt && (
            <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-gray-600">
              {post.excerpt}
            </p>
          )}

          {post.tags && post.tags.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {post.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="border-2 border-neo-black bg-neo-bg px-2 py-0.5 text-[10px] font-bold uppercase"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-neo-pink transition-all group-hover:gap-3">
            Read Tutorial
            <ArrowRight size={16} strokeWidth={3} />
          </div>
        </div>
      </article>
    </Link>
  );
}
