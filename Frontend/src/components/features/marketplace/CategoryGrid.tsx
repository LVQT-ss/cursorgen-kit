'use client';

import { motion } from 'framer-motion';
import { Gamepad2, Monitor, Smartphone, Gift, Wrench, User, CreditCard, ShoppingBag, Zap, Crown, Palette, TrendingUp, Music, Tv, Bot } from 'lucide-react';
import Link from 'next/link';

interface CategoryItem {
    icon: typeof Gamepad2;
    name: string;
    href: string;
    color: string;
    bgColor: string;
}

const categories: CategoryItem[] = [
    { icon: Gamepad2, name: 'Acc Gacha', href: '/accounts/gacha', color: '#6366F1', bgColor: '#EEF2FF' },
    { icon: Monitor, name: 'Acc Steam', href: '/accounts/steam', color: '#EF4444', bgColor: '#FEF2F2' },
    { icon: Smartphone, name: 'Game Mobile', href: '/accounts/mobile', color: '#10B981', bgColor: '#ECFDF5' },
    { icon: Gift, name: 'Gift Card', href: '/giftcard', color: '#F59E0B', bgColor: '#FFFBEB' },
    { icon: Wrench, name: 'Services', href: '/services', color: '#8B5CF6', bgColor: '#F5F3FF' },
    { icon: User, name: 'Tài khoản', href: '/accounts', color: '#3B82F6', bgColor: '#EFF6FF' },
    { icon: CreditCard, name: 'Top up', href: '/topup', color: '#EC4899', bgColor: '#FDF2F8' },
    { icon: Palette, name: 'CS2 Skins', href: '/skins', color: '#FBBF24', bgColor: '#FFFBEB' },
];

export function CategoryGrid() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl lg:rounded-2xl border border-[#E2E8F0] dark:border-gray-700 p-3 lg:p-6 shadow-lg"
        >
            <div className="grid grid-cols-4 lg:grid-cols-8 gap-2 lg:gap-4">
                {categories.map((cat, index) => {
                    const Icon = cat.icon;
                    return (
                        <Link key={cat.name} href={cat.href}>
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.1 + index * 0.03 }}
                                whileHover={{ y: -4, scale: 1.05 }}
                                className="flex flex-col items-center gap-1.5 lg:gap-3 p-2 lg:p-4 rounded-xl cursor-pointer transition-all hover:shadow-md"
                                style={{ backgroundColor: cat.bgColor }}
                            >
                                <div
                                    className="w-8 h-8 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl flex items-center justify-center shadow-sm"
                                    style={{ backgroundColor: 'white' }}
                                >
                                    <Icon className="w-4 h-4 lg:w-7 lg:h-7" style={{ color: cat.color }} />
                                </div>
                                <span className="text-[8px] lg:text-sm font-semibold text-[#1A1A1A] dark:text-white text-center leading-tight">
                                    {cat.name}
                                </span>
                            </motion.div>
                        </Link>
                    );
                })}
            </div>
        </motion.div>
    );
}
