'use client';

import { useQuery } from '@tanstack/react-query';
import { Trophy, Crown, Medal, Star, Flame, Zap } from 'lucide-react';
import Link from 'next/link';
import { useFormatPrice } from '@/hooks/useFormatPrice';

interface LeaderboardEntry {
    userId: string;
    username: string;
    fullName: string;
    avatar?: string;
    totalSpent?: number;
    totalOrders?: number;
    rank: number;
}

interface LeaderboardData {
    topSpenders: LeaderboardEntry[];
    topBuyers: LeaderboardEntry[];
    weeklyChampions: LeaderboardEntry[];
}

// Mock data - replace with actual API call
const mockLeaderboardData: LeaderboardData = {
    topSpenders: [
        { userId: '1', username: 'ProGamer99', fullName: 'Pro Gamer', totalSpent: 15000000, rank: 1 },
        { userId: '2', username: 'VietNamNumber1', fullName: 'Vietnam #1', totalSpent: 12000000, rank: 2 },
        { userId: '3', username: 'GameMaster', fullName: 'Game Master', totalSpent: 8500000, rank: 3 },
    ],
    topBuyers: [
        { userId: '4', username: 'CollectorKing', fullName: 'Collector', totalOrders: 156, rank: 1 },
        { userId: '5', username: 'AccountHunter', fullName: 'Hunter', totalOrders: 124, rank: 2 },
    ],
    weeklyChampions: [
        { userId: '6', username: 'WeeklyKing', fullName: 'Weekly King', totalSpent: 5000000, rank: 1 },
    ],
};


export function LeaderboardBanner() {
    const { formatPrice: formatCurrency } = useFormatPrice();
    // TODO: Replace with actual API call
    // const { data } = useQuery({
    //     queryKey: ['leaderboard-banner'],
    //     queryFn: () => leaderboardApi.getTopUsers(),
    // });

    const data = mockLeaderboardData;

    const items = [
        // Top Spenders
        ...(data?.topSpenders || []).map((entry, idx) => ({
            icon: idx === 0 ? Crown : idx === 1 ? Medal : Star,
            iconColor: idx === 0 ? 'text-yellow-500' : idx === 1 ? 'text-gray-400' : 'text-orange-400',
            label: '💰 Top Chi Tiêu',
            name: entry.username,
            value: formatCurrency(entry.totalSpent || 0),
            rank: entry.rank,
        })),
        // Top Buyers
        ...(data?.topBuyers || []).map((entry, idx) => ({
            icon: idx === 0 ? Flame : Zap,
            iconColor: idx === 0 ? 'text-red-500' : 'text-blue-500',
            label: '🛒 Top Mua Hàng',
            name: entry.username,
            value: `${entry.totalOrders} đơn`,
            rank: entry.rank,
        })),
        // Weekly Champions
        ...(data?.weeklyChampions || []).map((entry) => ({
            icon: Trophy,
            iconColor: 'text-purple-500',
            label: '🏆 Vô Địch Tuần',
            name: entry.username,
            value: formatCurrency(entry.totalSpent || 0),
            rank: entry.rank,
        })),
    ];

    // Duplicate items for seamless loop
    const duplicatedItems = [...items, ...items];

    return (
        <Link href="/leaderboard" className="block cursor-pointer">
            <div className="w-full bg-gradient-to-r from-[#0EA5E9]/5 via-[#0EA5E9]/10 to-[#0EA5E9]/5 dark:from-[#0EA5E9]/10 dark:via-[#0EA5E9]/20 dark:to-[#0EA5E9]/10 border-b border-[#E2E8F0] dark:border-[#27272A] overflow-hidden transition-colors hover:from-[#0EA5E9]/10 hover:via-[#0EA5E9]/15 hover:to-[#0EA5E9]/10 dark:hover:from-[#0EA5E9]/15 dark:hover:via-[#0EA5E9]/25 dark:hover:to-[#0EA5E9]/15">
                <div className="relative flex overflow-hidden">
                    <div className="animate-marquee flex whitespace-nowrap py-2">
                        {duplicatedItems.map((item, index) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={index}
                                    className="inline-flex items-center gap-2 px-6 border-r border-[#E2E8F0] dark:border-[#27272A]"
                                >
                                    <Icon className={`h-4 w-4 ${item.iconColor}`} />
                                    <span className="text-xs text-[#64748B] dark:text-[#A1A1AA]">{item.label}</span>
                                    <span className="text-sm font-semibold text-[#1A1A1A] dark:text-white">{item.name}</span>
                                    <span className="text-xs bg-[#0EA5E9]/10 dark:bg-[#0EA5E9]/20 text-[#0EA5E9] dark:text-[#38BDF8] px-2 py-0.5 rounded-full font-medium">
                                        {item.value}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </Link>
    );
}
