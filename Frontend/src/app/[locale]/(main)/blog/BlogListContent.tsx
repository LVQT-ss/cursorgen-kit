'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Clock, User, ArrowRight, BookOpen, Newspaper, Search } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { CollectionPageJsonLd, calculateReadingTime } from '@/components/seo/JsonLd';
import type { BlogPost, BlogCategory } from '@/types';

interface Props {
    initialPosts?: BlogPost[];
    initialCategories?: BlogCategory[];
}

export function BlogListContent({ initialPosts = [], initialCategories = [] }: Props) {
    const locale = useLocale();
    const isVi = locale === 'vi';
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dailyacc247.com';

    const posts = initialPosts;

    // Filter posts
    const filteredPosts = useMemo(() => {
        let result = posts;
        if (activeCategory !== 'all') {
            result = result.filter(p => p.category?.id === activeCategory);
        }
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(p => {
                const title = isVi ? p.titleVi : p.titleEn;
                const excerpt = isVi ? p.excerptVi : p.excerptEn;
                return title?.toLowerCase().includes(q) || excerpt?.toLowerCase().includes(q);
            });
        }
        return result;
    }, [posts, activeCategory, searchQuery, isVi]);

    const featuredPost = filteredPosts[0];
    const remainingPosts = filteredPosts.slice(1);

    const getTitle = (post: BlogPost) => isVi ? post.titleVi : post.titleEn;
    const getExcerpt = (post: BlogPost) => isVi ? (post.excerptVi || '') : (post.excerptEn || '');
    const getSlug = (post: BlogPost) => isVi ? post.slugVi : post.slugEn;
    const getCategoryName = (post: BlogPost) => isVi ? post.category?.nameVi : post.category?.nameEn;
    const getReadingTime = (post: BlogPost) => {
        const content = isVi ? post.contentVi : post.contentEn;
        return content ? calculateReadingTime(content) : 3;
    };
    const formatDate = (dateStr: string) => {
        try {
            return format(new Date(dateStr), 'dd MMM, yyyy', isVi ? { locale: vi } : {});
        } catch { return dateStr; }
    };

    return (
        <>
            <CollectionPageJsonLd
                name={isVi ? 'Tin tức & Hướng dẫn' : 'News & Guides'}
                description={isVi ? 'Tin tức mới nhất và hướng dẫn sử dụng DailyAcc247' : 'Latest news and guides for DailyAcc247'}
                url={`${SITE_URL}/${locale}/blog`}
            />

            <div className="min-h-screen">
                {/* Hero Header */}
                <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 text-white">
                    <div className="container py-12 md:py-16">
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="text-center max-w-3xl mx-auto"
                        >
                            <div className="flex items-center justify-center gap-2 mb-4">
                                <Newspaper className="h-6 w-6 text-blue-400" />
                                <span className="text-blue-400 font-medium text-sm uppercase tracking-wider">
                                    DailyAcc247 Blog
                                </span>
                            </div>
                            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-blue-300">
                                {isVi ? 'Tin tức & Hướng dẫn' : 'News & Guides'}
                            </h1>
                            <p className="text-lg text-blue-200/80 mb-8">
                                {isVi
                                    ? 'Cập nhật mới nhất, hướng dẫn nạp tiền, mua tài khoản game và sử dụng website'
                                    : 'Latest updates, top-up guides, game account tips and website tutorials'}
                            </p>

                            {/* Search */}
                            <div className="relative max-w-md mx-auto">
                                <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                                <Input
                                    placeholder={isVi ? 'Tìm bài viết...' : 'Search posts...'}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400 h-11 rounded-full backdrop-blur-sm"
                                />
                            </div>
                        </motion.div>
                    </div>
                </div>

                <div className="container py-8">
                    {/* Category Tabs */}
                    {initialCategories.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.1 }}
                            className="flex flex-wrap gap-2 mb-8"
                        >
                            <button
                                onClick={() => setActiveCategory('all')}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                    activeCategory === 'all'
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                                        : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                                }`}
                            >
                                {isVi ? 'Tất cả' : 'All'}
                            </button>
                            {initialCategories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setActiveCategory(cat.id)}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                        activeCategory === cat.id
                                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                                            : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                                    }`}
                                >
                                    {isVi ? cat.nameVi : cat.nameEn}
                                </button>
                            ))}
                        </motion.div>
                    )}

                    {filteredPosts.length === 0 ? (
                        <div className="text-center py-20 text-muted-foreground">
                            <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg">{isVi ? 'Chưa có bài viết nào.' : 'No posts found.'}</p>
                        </div>
                    ) : (
                        <>
                            {/* Featured Post Hero */}
                            {featuredPost && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.15 }}
                                    className="mb-10"
                                >
                                    <Link href={`/${locale}/blog/${getSlug(featuredPost)}`}>
                                        <Card className="overflow-hidden group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg">
                                            <div className="grid md:grid-cols-2 gap-0">
                                                <div className="relative aspect-video md:aspect-auto md:min-h-[360px] overflow-hidden">
                                                    <Image
                                                        src={featuredPost.thumbnail || '/images/product-placeholder.png'}
                                                        alt={getTitle(featuredPost)}
                                                        fill
                                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                                        priority
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent md:bg-gradient-to-r" />
                                                    <Badge className="absolute top-4 left-4 bg-blue-600/90 text-white backdrop-blur-sm">
                                                        ⭐ {isVi ? 'Nổi bật' : 'Featured'}
                                                    </Badge>
                                                </div>
                                                <CardContent className="p-6 md:p-8 flex flex-col justify-center">
                                                    <div className="flex items-center gap-3 mb-3">
                                                        {getCategoryName(featuredPost) && (
                                                            <Badge variant="secondary" className="text-xs">
                                                                {getCategoryName(featuredPost)}
                                                            </Badge>
                                                        )}
                                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                            <Clock className="h-3 w-3" />
                                                            {getReadingTime(featuredPost)} {isVi ? 'phút đọc' : 'min read'}
                                                        </span>
                                                    </div>
                                                    <h2 className="text-2xl md:text-3xl font-bold mb-3 group-hover:text-blue-600 transition-colors line-clamp-3">
                                                        {getTitle(featuredPost)}
                                                    </h2>
                                                    <p className="text-muted-foreground mb-4 line-clamp-3 text-base">
                                                        {getExcerpt(featuredPost) || (isVi ? 'Nhấn để đọc thêm...' : 'Click to read more...')}
                                                    </p>
                                                    <div className="flex items-center justify-between mt-auto">
                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                            {featuredPost.author?.fullName && (
                                                                <>
                                                                    <User className="h-3.5 w-3.5" />
                                                                    <span>{featuredPost.author.fullName}</span>
                                                                    <span>•</span>
                                                                </>
                                                            )}
                                                            <span>{formatDate(featuredPost.publishedAt || featuredPost.createdAt)}</span>
                                                        </div>
                                                        <span className="text-blue-600 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                                                            {isVi ? 'Đọc thêm' : 'Read more'}
                                                            <ArrowRight className="h-4 w-4" />
                                                        </span>
                                                    </div>
                                                </CardContent>
                                            </div>
                                        </Card>
                                    </Link>
                                </motion.div>
                            )}

                            {/* Post Grid */}
                            {remainingPosts.length > 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {remainingPosts.map((post, index) => (
                                        <motion.div
                                            key={post.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
                                        >
                                            <Link href={`/${locale}/blog/${getSlug(post)}`}>
                                                <Card className="h-full group hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col border-0 shadow-sm hover:-translate-y-1">
                                                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                                                        <Image
                                                            src={post.thumbnail || '/images/product-placeholder.png'}
                                                            alt={getTitle(post)}
                                                            fill
                                                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                                                        />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                                                        {getCategoryName(post) && (
                                                            <Badge className="absolute top-3 left-3 bg-white/90 text-slate-700 text-xs backdrop-blur-sm">
                                                                {getCategoryName(post)}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <CardContent className="p-5 flex-grow flex flex-col">
                                                        <div className="flex items-center gap-3 mb-2 text-xs text-muted-foreground">
                                                            <span className="flex items-center gap-1">
                                                                <Clock className="h-3 w-3" />
                                                                {getReadingTime(post)} {isVi ? 'phút' : 'min'}
                                                            </span>
                                                            <span>•</span>
                                                            <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                                                        </div>
                                                        <h3 className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                                                            {getTitle(post)}
                                                        </h3>
                                                        <p className="text-sm text-muted-foreground line-clamp-2 flex-grow">
                                                            {getExcerpt(post) || (isVi ? 'Nhấn để đọc thêm...' : 'Click to read more...')}
                                                        </p>
                                                        <div className="flex items-center justify-between mt-4 pt-3 border-t">
                                                            {post.author?.fullName && (
                                                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                                    <User className="h-3 w-3" />
                                                                    {post.author.fullName}
                                                                </span>
                                                            )}
                                                            <span className="text-blue-600 text-xs font-medium flex items-center gap-1 group-hover:gap-2 transition-all ml-auto">
                                                                {isVi ? 'Đọc' : 'Read'}
                                                                <ArrowRight className="h-3 w-3" />
                                                            </span>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
