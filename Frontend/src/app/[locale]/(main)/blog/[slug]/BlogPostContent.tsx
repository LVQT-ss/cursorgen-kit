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
    Heart,
    Camera,
    Lightbulb
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ArticleJsonLd, BreadcrumbJsonLd, calculateReadingTime } from '@/components/seo/JsonLd';
import { ensureImgAlt } from '@/lib/utils';
import { toast } from 'sonner';

interface ContentSection {
    id: string;
    heading: string;
    body: string;
    image?: string;
    imageCaption?: string;
    tip?: string;
}

// Extend BlogPost locally to support new sections/related info until backend adds it.
interface ExtendedBlogPost extends Omit<BlogPost, 'author'> {
    author?: {
        fullName?: string;
        avatar?: string;
    };
    sections?: ContentSection[];
    tags?: string[];
    likes?: number;
    relatedPosts?: BlogPost[];
}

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
    const [readingProgress, setReadingProgress] = useState(0);
    const [liked, setLiked] = useState(false);
    const [imgLoaded, setImgLoaded] = useState<Record<string, boolean>>({});

    const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://KeyHay.com';

    const { data, isLoading } = useQuery({
        queryKey: ['blog-post', slug],
        queryFn: () => blogApi.getPostBySlug(slug),
        initialData: initialPost ? { data: initialPost, success: true, message: 'Initial ISR' } as any : undefined,
    });

    const post = data?.data as ExtendedBlogPost | undefined;

    const title = post ? (isVi ? post.titleVi : post.titleEn) : '';
    const rawContent = post ? (isVi ? post.contentVi : post.contentEn) : '';
    const publishedAt = post?.publishedAt || post?.createdAt || '';
    const categoryName = post ? (isVi ? post.category?.nameVi : post.category?.nameEn) : '';
    const categorySlug = post ? (isVi ? post.category?.slugVi : post.category?.slugEn) : '';
    const readingTime = rawContent ? calculateReadingTime(rawContent) : 3;

    const postLikes = post?.likes || 0;
    const currentLikes = postLikes + (liked ? 1 : 0);

    const processedContent = useMemo(() => {
        if (!rawContent) return '';
        const withIds = addIdsToHeadings(rawContent);
        return ensureImgAlt(withIds, title || (isVi ? 'Bài viết KeyHay' : 'KeyHay article'));
    }, [rawContent, title, isVi]);

    // Construct TOC based on sections if they exist, otherwise fallback to parsing HTML
    const tocItems = useMemo(() => {
        if (post?.sections && post.sections.length > 0) {
            return post.sections.map((sec, idx) => ({
                id: sec.id || `section-${idx}`,
                text: sec.heading,
                level: 2
            }));
        }
        return rawContent ? extractToc(processedContent) : [];
    }, [processedContent, post?.sections, rawContent]);

    // Reading Progress Listener
    useEffect(() => {
        const updateProgress = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
            setReadingProgress(Math.min(100, Math.max(0, progress)));
        };
        window.addEventListener('scroll', updateProgress, { passive: true });
        updateProgress();
        return () => window.removeEventListener('scroll', updateProgress);
    }, []);

    // IntersectionObserver for TOC highlight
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
                authorName={post.author?.fullName || 'KeyHay'}
                section={categoryName || undefined}
            />
            <BreadcrumbJsonLd items={[
                { name: isVi ? 'Trang chủ' : 'Home', url: `${SITE_URL}/${locale}` },
                { name: 'Blog', url: `${SITE_URL}/${locale}/blog` },
                ...(categoryName ? [{ name: categoryName, url: `${SITE_URL}/${locale}/blog?category=${categorySlug}` }] : []),
                { name: title, url: canonicalUrl },
            ]} />

            {/* [1] READING PROGRESS BAR */}
            <div 
                className="fixed top-0 left-0 z-[60] h-[3px] bg-blue-600 transition-all duration-100 ease-linear rounded-r-full"
                style={{ width: `${readingProgress}%` }}
            />

            <article className="min-h-screen">
                {/* [2] HERO SECTION */}
                <div className="relative w-full aspect-[21/7] md:aspect-[4/1] overflow-hidden bg-slate-900">
                    <Image
                        src={post.thumbnail || '/images/product-placeholder.png'}
                        alt={title}
                        fill
                        className="object-cover opacity-80"
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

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

                        {/* Tags row inside Hero */}
                        {(post.tags && post.tags.length > 0) && (
                            <div className="flex flex-wrap gap-2 mt-4">
                                {post.tags.map(tag => (
                                    <span key={tag} className="bg-white/20 backdrop-blur-sm text-white text-xs font-medium px-3 py-1 rounded-full border border-white/30">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* [3] STICKY META BAR */}
                <div className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-40">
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
                        <div className="flex items-center gap-2">
                            {readingProgress > 0 && (
                                <span className="hidden sm:inline-block text-xs font-mono text-muted-foreground bg-muted rounded-full px-2 py-0.5">
                                    {readingProgress}%
                                </span>
                            )}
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
                            <Button variant="ghost" size="sm" onClick={handleCopyLink} className="rounded-full">
                                <Link2 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={handleShareFacebook} className="rounded-full">
                                <Share2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* [4] Content + ToC layout */}
                <div className="container py-8">
                    <div className="flex gap-8 relative">
                        {/* Main content */}
                        <div className="flex-1 min-w-0 max-w-4xl">
                            
                            {/* EXCERPT BOX */}
                            {(isVi ? post.excerptVi : post.excerptEn) && (
                                <div className="bg-blue-50 dark:bg-blue-950/30 border-l-4 border-blue-500 p-4 rounded-r-xl mb-8">
                                    <p className="text-base text-blue-700 dark:text-blue-300 italic">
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
                                        {tocItems.map((item, idx) => {
                                            const h2Count = tocItems.filter((i, index) => index <= idx && i.level === 2).length;
                                            return (
                                                <a
                                                    key={item.id}
                                                    href={`#${item.id}`}
                                                    className={`block text-sm py-1 transition-colors ${item.level === 3 ? 'pl-4' : ''} ${
                                                        activeHeading === item.id
                                                            ? 'text-blue-600 font-medium'
                                                            : 'text-muted-foreground hover:text-foreground'
                                                    }`}
                                                >
                                                    {item.level === 2 && (
                                                        <span className="font-mono text-xs text-blue-400 mr-2">
                                                            {h2Count.toString().padStart(2, '0')}.
                                                        </span>
                                                    )}
                                                    {item.text}
                                                </a>
                                            )
                                        })}
                                    </nav>
                                </div>
                            )}

                            {/* ARTICLE SECTIONS OR FALLBACK CONTENT */}
                            {post.sections && post.sections.length > 0 ? (
                                <div>
                                    {post.sections.map((section, i) => (
                                        <section key={section.id} id={section.id || `section-${i}`} className="mb-12 scroll-mt-20">
                                            
                                            {/* ENHANCED HEADING <h2> */}
                                            <div className="flex items-baseline gap-3 mb-4 pb-3 border-b border-slate-200 dark:border-slate-700">
                                                <span className="font-mono text-xl font-semibold text-blue-600 dark:text-blue-400">
                                                    {(i + 1).toString().padStart(2, '0')}.
                                                </span>
                                                <h2 className={`text-2xl font-bold transition-colors duration-300 ${
                                                    activeHeading === section.id 
                                                        ? 'text-blue-600 dark:text-blue-400' 
                                                        : 'text-slate-900 dark:text-slate-100'
                                                }`}>
                                                    {section.heading}
                                                </h2>
                                            </div>

                                            {/* BODY TEXT */}
                                            <div
                                                className="prose prose-slate dark:prose-invert max-w-none
                                                    prose-headings:scroll-mt-20
                                                    prose-h3:text-xl prose-h3:font-semibold
                                                    prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline
                                                    prose-pre:rounded-xl prose-pre:shadow-sm
                                                    prose-ol:list-decimal prose-ol:pl-6
                                                    prose-li:marker:text-blue-500"
                                                dangerouslySetInnerHTML={{ __html: section.body }}
                                            />

                                            {/* TUTORIAL IMAGE */}
                                            {section.image && (
                                                <figure className="my-8 not-prose">
                                                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-md bg-slate-100 dark:bg-slate-800">
                                                        <div className="relative aspect-video">
                                                            {!imgLoaded[section.id || `img-${i}`] && (
                                                                <div className="absolute inset-0 bg-slate-200 dark:bg-slate-700 animate-pulse" />
                                                            )}
                                                            <Image 
                                                                src={section.image}
                                                                alt={section.imageCaption || section.heading}
                                                                fill
                                                                className={`object-cover transition-opacity duration-500 ${imgLoaded[section.id || `img-${i}`] ? 'opacity-100' : 'opacity-0'}`}
                                                                onLoad={() => setImgLoaded(p => ({...p, [section.id || `img-${i}`]: true}))}
                                                                priority={i === 0}
                                                            />
                                                        </div>
                                                        <figcaption className="px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400 italic text-center">
                                                            <Camera className="inline-block w-4 h-4 mr-2 mb-0.5" />
                                                            {section.imageCaption || section.heading}
                                                        </figcaption>
                                                    </div>
                                                </figure>
                                            )}

                                            {/* PRO TIP BOX */}
                                            {section.tip && (
                                                <div className="not-prose my-6 rounded-xl p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 flex gap-3 items-start">
                                                    <Lightbulb className="text-amber-500 flex-shrink-0 mt-0.5" size={18} />
                                                    <div>
                                                        <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
                                                            {isVi ? 'Mẹo hữu ích' : 'Pro Tip'}
                                                        </div>
                                                        <div 
                                                            className="text-sm text-amber-800 dark:text-amber-200 leading-relaxed"
                                                            dangerouslySetInnerHTML={{ __html: section.tip }}
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                        </section>
                                    ))}
                                </div>
                            ) : (
                                /* FALLBACK ARTICLE CONTENT */
                                <div
                                    className="prose prose-lg prose-slate dark:prose-invert max-w-none
                                        prose-headings:scroll-mt-20
                                        prose-h1:text-3xl prose-h1:font-extrabold prose-h1:mt-10 prose-h1:mb-6 prose-h1:text-slate-900 dark:prose-h1:text-white
                                        prose-h2:text-2xl prose-h2:font-bold prose-h2:border-b prose-h2:border-slate-200 dark:prose-h2:border-slate-700 prose-h2:pb-3 prose-h2:mb-5 prose-h2:mt-10
                                        prose-h3:text-xl prose-h3:font-semibold prose-h3:mt-8 prose-h3:mb-4 prose-h3:text-blue-700 dark:prose-h3:text-blue-400
                                        prose-p:text-base prose-p:leading-relaxed prose-p:mb-5 prose-p:text-slate-700 dark:prose-p:text-slate-300
                                        prose-img:rounded-xl prose-img:shadow-lg prose-img:mx-auto prose-img:my-8 prose-img:border prose-img:border-slate-200 dark:prose-img:border-slate-700
                                        prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline prose-a:font-medium
                                        prose-strong:text-slate-900 dark:prose-strong:text-white prose-strong:font-bold
                                        prose-blockquote:border-l-4 prose-blockquote:border-l-blue-500 prose-blockquote:bg-blue-50/60 dark:prose-blockquote:bg-blue-950/30 prose-blockquote:rounded-r-xl prose-blockquote:py-2 prose-blockquote:px-5 prose-blockquote:not-italic prose-blockquote:text-blue-800 dark:prose-blockquote:text-blue-200
                                        prose-pre:rounded-xl prose-pre:shadow-sm
                                        prose-ol:list-decimal prose-ol:pl-6 prose-ol:space-y-2
                                        prose-ul:space-y-2 prose-ul:pl-6
                                        prose-li:marker:text-blue-500 prose-li:leading-relaxed"
                                    dangerouslySetInnerHTML={{ __html: processedContent }}
                                />
                            )}

                            {/* [4D] TAGS ROW */}
                            {post.tags && post.tags.length > 0 && (
                                <div className="mt-10 flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-medium text-slate-500 mr-2">{isVi ? 'Từ khóa:' : 'Tags:'}</span>
                                    {post.tags.map(tag => (
                                        <span 
                                            key={tag} 
                                            className="bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 text-sm text-slate-600 dark:text-slate-300 px-3 py-1 rounded-full transition-colors duration-200 cursor-pointer"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {/* [4E] LIKE / SHARE BAR */}
                            <div className="border-t border-slate-200 dark:border-slate-800 pt-6 mt-6 flex items-center gap-3 flex-wrap">
                                <button 
                                    onClick={() => setLiked(!liked)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all duration-200 cursor-pointer ${
                                        liked 
                                            ? 'bg-red-50 dark:bg-red-950/30 text-red-500 border-red-200 dark:border-red-800' 
                                            : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700 hover:border-blue-300 hover:text-blue-600'
                                    }`}
                                >
                                    <Heart size={16} className={liked ? "fill-current" : ""} />
                                    {currentLikes} {isVi ? 'Thích' : 'Likes'}
                                </button>

                                <button onClick={handleShareFacebook} className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400 hover:border-blue-300 dark:hover:border-blue-700 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                                    <Share2 size={16} />
                                    {isVi ? 'Chia sẻ FB' : 'Share FB'}
                                </button>

                                <button onClick={handleCopyLink} className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400 hover:border-blue-300 dark:hover:border-blue-700 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                                    <Link2 size={16} />
                                    {isVi ? 'Copy Link' : 'Copy Link'}
                                </button>
                            </div>

                            {/* [4F] AUTHOR CARD */}
                            <div className="bg-gradient-to-br from-blue-50 to-slate-50 dark:from-blue-950/20 dark:to-slate-800/50 border border-blue-100 dark:border-blue-900 rounded-2xl p-6 mt-8 shadow-sm flex flex-col sm:flex-row gap-5 items-start">
                                {/* Avatar */}
                                <div className="flex-shrink-0">
                                    {post.author?.avatar ? (
                                        <Image 
                                            src={post.author.avatar!} 
                                            alt={post.author.fullName || 'Author'} 
                                            width={56} 
                                            height={56} 
                                            className="rounded-full ring-2 ring-blue-200 dark:ring-blue-800 object-cover"
                                        />
                                    ) : (
                                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white font-bold text-xl flex items-center justify-center">
                                            {post.author?.fullName?.charAt(0) || 'K'}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <div className="text-xs font-mono uppercase tracking-widest text-blue-500 dark:text-blue-400 mb-1">
                                        {isVi ? 'Tác giả' : 'Author'}
                                    </div>
                                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                                        {post.author?.fullName || 'KeyHay Team'}
                                    </h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mt-2">
                                        {isVi 
                                            ? 'Thành viên ban biên tập KeyHay, chuyên cung cấp các hướng dẫn về game, phần mềm và thủ thuật công nghệ hữu ích.'
                                            : 'KeyHay Editorial Team member, specializing in game guides, software, and useful tech tips.'
                                        }
                                    </p>
                                </div>
                            </div>

                            {/* [4G] RELATED POSTS */}
                            {post.relatedPosts && post.relatedPosts.length > 0 && (
                                <div className="mt-12">
                                    <h3 className="text-xl font-bold mb-5 pb-3 border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
                                        {isVi ? 'Bài viết liên quan' : 'Related Posts'}
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {post.relatedPosts.map(related => (
                                            <Link key={related.id} href={`/${locale}/blog/${isVi ? related.slugVi : related.slugEn}`}>
                                                <div className="group cursor-pointer bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition-all duration-200 h-full flex flex-col">
                                                    <div className="relative aspect-video overflow-hidden bg-slate-100 dark:bg-slate-700">
                                                        <Image 
                                                            src={related.thumbnail || '/images/product-placeholder.png'} 
                                                            alt={isVi ? related.titleVi : related.titleEn}
                                                            fill
                                                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                                                        />
                                                    </div>
                                                    <div className="p-4 flex-1 flex flex-col">
                                                        <div className="mb-2">
                                                            <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 text-[10px] px-2 py-0.5 rounded font-medium uppercase tracking-wider">
                                                                {isVi ? related.category?.nameVi : related.category?.nameEn}
                                                            </span>
                                                        </div>
                                                        <h4 className="text-sm font-medium leading-snug mt-1 line-clamp-2 text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                            {isVi ? related.titleVi : related.titleEn}
                                                        </h4>
                                                        <div className="text-xs text-slate-400 dark:text-slate-500 mt-auto pt-3 font-mono flex items-center gap-1.5">
                                                            <Clock size={12} />
                                                            {format(new Date(related.publishedAt || related.createdAt), 'MMM dd, yyyy', isVi ? { locale: viLocale } : {})}
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </div>

                        {/* [4B] Desktop Table of Contents — sticky sidebar */}
                        {tocItems.length > 0 && (
                            <aside className="hidden lg:block w-64 shrink-0">
                                <div className="sticky top-20">
                                    <div className="bg-muted/30 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                                        <h3 className="font-semibold text-sm mb-4 text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                            <List className="h-4 w-4" />
                                            {isVi ? 'Mục lục' : 'Contents'}
                                        </h3>
                                        
                                        <nav className="space-y-1">
                                            {tocItems.map((item, idx) => {
                                                const isActive = activeHeading === item.id;
                                                // Đếm số lượng H2 đã đi qua để in số 01, 02..
                                                const h2Count = tocItems.filter((i, index) => index <= idx && i.level === 2).length;
                                                
                                                return (
                                                    <a
                                                        key={item.id}
                                                        href={`#${item.id}`}
                                                        className={`block text-sm py-1.5 border-l-2 transition-all ${
                                                            item.level === 3 ? 'pl-5' : 'pl-3'
                                                        } ${
                                                            isActive
                                                                ? 'border-blue-600 text-blue-600 font-medium bg-blue-50/50 dark:bg-blue-950/20 rounded-r-lg'
                                                                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-slate-300 dark:hover:border-slate-700'
                                                        }`}
                                                    >
                                                        {item.level === 2 && (
                                                            <span className="font-mono text-xs text-blue-400 mr-2">
                                                                {h2Count.toString().padStart(2, '0')}.
                                                            </span>
                                                        )}
                                                        {item.text}
                                                    </a>
                                                );
                                            })}
                                        </nav>

                                        {/* Progress mini bar dưới TOC */}
                                        <div className="border-t border-slate-200 dark:border-slate-700 mt-4 pt-4">
                                            <div className="text-xs text-muted-foreground flex justify-between mb-2">
                                                <span>{isVi ? 'Tiến độ đọc' : 'Reading progress'}</span>
                                            </div>
                                            <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-blue-600 rounded-full transition-all duration-200 ease-out" 
                                                    style={{ width: `${readingProgress}%` }}
                                                />
                                            </div>
                                        </div>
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
