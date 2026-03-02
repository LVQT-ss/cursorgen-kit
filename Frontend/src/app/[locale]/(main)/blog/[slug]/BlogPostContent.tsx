'use client';

import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { blogApi } from '@/lib/api/blog.api';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import Link from 'next/link';
import { format } from 'date-fns';
import { vi as viLocale } from 'date-fns/locale';
import type { BlogPost } from '@/types';
import { useLocale } from 'next-intl';
import {
    Clock,
    User,
    Calendar,
    ChevronRight,
    Home,
    Share2,
    Link2,
    Eye,
    ArrowLeft,
    List,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ArticleJsonLd, BreadcrumbJsonLd, calculateReadingTime } from '@/components/seo/JsonLd';
import { ensureImgAlt } from '@/lib/utils';
import { toast } from 'sonner';

interface Props {
    slug: string;
    initialPost?: BlogPost;
}

interface TocItem {
    id: string;
    text: string;
    level: number;
}

function extractToc(html: string): TocItem[] {
    const regex = /<h([2-3])[^>]*(?:id="([^"]*)")?[^>]*>(.*?)<\/h[2-3]>/gi;
    const items: TocItem[] = [];
    let match;
    let counter = 0;

    while ((match = regex.exec(html)) !== null) {
        const level = parseInt(match[1]);
        const existingId = match[2];
        const text = match[3].replace(/<[^>]*>/g, '');
        const id = existingId || `heading-${counter}`;
        items.push({ id, text, level });
        counter++;
    }
    return items;
}

function addIdsToHeadings(html: string): string {
    let counter = 0;
    return html.replace(/<h([2-3])([^>]*)>(.*?)<\/h([2-3])>/gi, (_match, level, attrs, content, _closeLevel) => {
        const hasId = /id="/.test(attrs);
        if (hasId) {
            counter++;
            return `<h${level}${attrs}>${content}</h${level}>`;
        }
        const id = `heading-${counter}`;
        counter++;
        return `<h${level}${attrs} id="${id}">${content}</h${level}>`;
    });
}

export function BlogPostContent({ slug, initialPost }: Props) {
    const locale = useLocale();
    const isVi = locale === 'vi';
    const [activeHeading, setActiveHeading] = useState<string>('');
    const [showToc, setShowToc] = useState(true);
    const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dailyacc247.com';

    const { data, isLoading } = useQuery({
        queryKey: ['blog-post', slug],
        queryFn: () => blogApi.getPostBySlug(slug),
        initialData: initialPost ? { data: initialPost, success: true, message: 'Initial ISR' } as any : undefined,
    });

    const post = data?.data;

    const title = post ? (isVi ? post.titleVi : post.titleEn) : '';
    const content = post ? (isVi ? post.contentVi : post.contentEn) : '';
    const publishedAt = post?.publishedAt || post?.createdAt || '';
    const categoryName = post ? (isVi ? post.category?.nameVi : post.category?.nameEn) : '';
    const categorySlug = post ? (isVi ? post.category?.slugVi : post.category?.slugEn) : '';
    const readingTime = content ? calculateReadingTime(content) : 3;

    const processedContent = useMemo(() => {
        if (!content) return '';
        const withIds = addIdsToHeadings(content);
        return ensureImgAlt(withIds, title || (isVi ? 'Bài viết DailyAcc247' : 'DailyAcc247 article'));
    }, [content, title, isVi]);
    const tocItems = useMemo(() => content ? extractToc(processedContent) : [], [processedContent]);

    // Track active heading via IntersectionObserver
    useEffect(() => {
        if (tocItems.length === 0) return;
        const observers: IntersectionObserver[] = [];

        tocItems.forEach((item) => {
            const el = document.getElementById(item.id);
            if (!el) return;
            const observer = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) setActiveHeading(item.id);
                },
                { rootMargin: '-80px 0px -70% 0px' }
            );
            observer.observe(el);
            observers.push(observer);
        });

        return () => observers.forEach(o => o.disconnect());
    }, [tocItems]);

    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success(isVi ? 'Đã sao chép link!' : 'Link copied!');
    };

    const handleShareFacebook = () => {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank');
    };

    if (isLoading) {
        return (
            <div className="container py-8 max-w-4xl">
                <Skeleton className="w-full aspect-video rounded-xl mb-8" />
                <Skeleton className="h-10 w-3/4 mb-4" />
                <Skeleton className="h-6 w-1/4 mb-8" />
                <div className="space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </div>
            </div>
        );
    }

    if (!post) {
        return (
            <div className="container py-20 text-center">
                <p className="text-xl text-muted-foreground mb-4">{isVi ? 'Không tìm thấy bài viết' : 'Post Not Found'}</p>
                <Link href={`/${locale}/blog`}>
                    <Button variant="outline">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {isVi ? 'Quay lại Blog' : 'Back to Blog'}
                    </Button>
                </Link>
            </div>
        );
    }

    const canonicalUrl = `${SITE_URL}/${locale}/blog/${slug}`;

    return (
        <>
            {/* JSON-LD */}
            <ArticleJsonLd
                title={title}
                description={isVi ? (post.excerptVi || post.titleVi) : (post.excerptEn || post.titleEn)}
                url={canonicalUrl}
                image={post.thumbnail || undefined}
                datePublished={publishedAt}
                dateModified={post.updatedAt}
                authorName={post.author?.fullName || 'DailyAcc247'}
                section={categoryName || undefined}
            />
            <BreadcrumbJsonLd items={[
                { name: isVi ? 'Trang chủ' : 'Home', url: `${SITE_URL}/${locale}` },
                { name: 'Blog', url: `${SITE_URL}/${locale}/blog` },
                ...(categoryName ? [{ name: categoryName, url: `${SITE_URL}/${locale}/blog?category=${categorySlug}` }] : []),
                { name: title, url: canonicalUrl },
            ]} />

            <article className="min-h-screen">
                {/* Hero Image */}
                <div className="relative w-full aspect-[21/9] md:aspect-[3/1] overflow-hidden bg-slate-900">
                    <Image
                        src={post.thumbnail || '/images/product-placeholder.png'}
                        alt={title}
                        fill
                        className="object-cover opacity-80"
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                    {/* Breadcrumbs on hero */}
                    <div className="absolute bottom-0 left-0 right-0 container pb-6 md:pb-10">
                        <nav className="flex items-center gap-1.5 text-sm text-white/70 mb-4 flex-wrap" aria-label="Breadcrumb">
                            <Link href={`/${locale}`} className="hover:text-white flex items-center gap-1">
                                <Home className="h-3.5 w-3.5" />
                                {isVi ? 'Trang chủ' : 'Home'}
                            </Link>
                            <ChevronRight className="h-3.5 w-3.5" />
                            <Link href={`/${locale}/blog`} className="hover:text-white">Blog</Link>
                            {categoryName && (
                                <>
                                    <ChevronRight className="h-3.5 w-3.5" />
                                    <span className="text-white/90">{categoryName}</span>
                                </>
                            )}
                        </nav>
                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight max-w-4xl">
                            {title}
                        </h1>
                    </div>
                </div>

                {/* Post meta bar */}
                <div className="border-b bg-background/95 backdrop-blur-sm sticky top-0 z-10">
                    <div className="container flex items-center justify-between py-3">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                            {post.author?.fullName && (
                                <span className="flex items-center gap-1.5">
                                    <User className="h-4 w-4" />
                                    {post.author.fullName}
                                </span>
                            )}
                            <span className="flex items-center gap-1.5">
                                <Calendar className="h-4 w-4" />
                                {format(new Date(publishedAt), 'dd MMM, yyyy', isVi ? { locale: viLocale } : {})}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Clock className="h-4 w-4" />
                                {readingTime} {isVi ? 'phút đọc' : 'min read'}
                            </span>
                            {post.viewCount !== undefined && post.viewCount > 0 && (
                                <span className="flex items-center gap-1.5">
                                    <Eye className="h-4 w-4" />
                                    {post.viewCount.toLocaleString()} {isVi ? 'lượt xem' : 'views'}
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-1">
                            {tocItems.length > 0 && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShowToc(!showToc)}
                                    className="lg:hidden"
                                >
                                    <List className="h-4 w-4" />
                                </Button>
                            )}
                            <Button variant="ghost" size="sm" onClick={handleCopyLink}>
                                <Link2 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={handleShareFacebook}>
                                <Share2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Content + ToC layout */}
                <div className="container py-8">
                    <div className="flex gap-8 relative">
                        {/* Main content */}
                        <div className="flex-1 min-w-0 max-w-4xl">
                            {/* Excerpt */}
                            {(isVi ? post.excerptVi : post.excerptEn) && (
                                <div className="bg-blue-50 dark:bg-blue-950/30 border-l-4 border-blue-500 p-4 rounded-r-lg mb-8">
                                    <p className="text-base text-blue-900 dark:text-blue-100 italic">
                                        {isVi ? post.excerptVi : post.excerptEn}
                                    </p>
                                </div>
                            )}

                            {/* Mobile ToC (expandable) */}
                            {tocItems.length > 0 && showToc && (
                                <div className="lg:hidden mb-8 bg-muted/50 rounded-xl p-4 border">
                                    <h3 className="font-semibold text-sm mb-3 text-muted-foreground uppercase tracking-wider">
                                        {isVi ? 'Mục lục' : 'Table of Contents'}
                                    </h3>
                                    <nav className="space-y-1">
                                        {tocItems.map((item) => (
                                            <a
                                                key={item.id}
                                                href={`#${item.id}`}
                                                className={`block text-sm py-1 transition-colors ${
                                                    item.level === 3 ? 'pl-4' : ''
                                                } ${
                                                    activeHeading === item.id
                                                        ? 'text-blue-600 font-medium'
                                                        : 'text-muted-foreground hover:text-foreground'
                                                }`}
                                            >
                                                {item.text}
                                            </a>
                                        ))}
                                    </nav>
                                </div>
                            )}

                            {/* Article content */}
                            <div
                                className="prose dark:prose-invert max-w-none
                                    prose-headings:scroll-mt-20
                                    prose-h2:text-2xl prose-h2:font-bold prose-h2:border-b prose-h2:pb-2 prose-h2:mb-4
                                    prose-h3:text-xl prose-h3:font-semibold
                                    prose-img:rounded-xl prose-img:shadow-lg prose-img:mx-auto
                                    prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline
                                    prose-blockquote:border-l-blue-500 prose-blockquote:bg-blue-50/50 prose-blockquote:dark:bg-blue-950/20 prose-blockquote:rounded-r-lg prose-blockquote:py-1
                                    prose-pre:rounded-xl prose-pre:shadow-sm
                                    prose-ol:list-decimal prose-ol:pl-6
                                    prose-li:marker:text-blue-500"
                                dangerouslySetInnerHTML={{ __html: processedContent }}
                            />

                            {/* Tags / Category */}
                            <div className="mt-10 pt-6 border-t flex items-center gap-3 flex-wrap">
                                {categoryName && (
                                    <Badge variant="secondary" className="text-sm px-3 py-1">
                                        {categoryName}
                                    </Badge>
                                )}
                            </div>

                            {/* Back to blog */}
                            <div className="mt-8">
                                <Link href={`/${locale}/blog`}>
                                    <Button variant="outline" size="lg">
                                        <ArrowLeft className="mr-2 h-4 w-4" />
                                        {isVi ? 'Quay lại Blog' : 'Back to Blog'}
                                    </Button>
                                </Link>
                            </div>
                        </div>

                        {/* Desktop Table of Contents — sticky sidebar */}
                        {tocItems.length > 0 && (
                            <aside className="hidden lg:block w-64 shrink-0">
                                <div className="sticky top-20">
                                    <div className="bg-muted/30 rounded-xl p-5 border">
                                        <h3 className="font-semibold text-sm mb-4 text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                            <List className="h-4 w-4" />
                                            {isVi ? 'Mục lục' : 'Contents'}
                                        </h3>
                                        <nav className="space-y-1">
                                            {tocItems.map((item) => (
                                                <a
                                                    key={item.id}
                                                    href={`#${item.id}`}
                                                    className={`block text-sm py-1.5 border-l-2 transition-all ${
                                                        item.level === 3 ? 'pl-5' : 'pl-3'
                                                    } ${
                                                        activeHeading === item.id
                                                            ? 'border-blue-600 text-blue-600 font-medium'
                                                            : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground'
                                                    }`}
                                                >
                                                    {item.text}
                                                </a>
                                            ))}
                                        </nav>
                                    </div>
                                </div>
                            </aside>
                        )}
                    </div>
                </div>
            </article>
        </>
    );
}
