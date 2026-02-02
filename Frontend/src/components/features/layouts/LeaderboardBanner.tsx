'use client';

import { useQuery } from '@tanstack/react-query';
import { Trophy, Crown, Medal, Star, Flame, Zap } from 'lucide-react';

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

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

export function LeaderboardBanner() {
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
        <div className="w-full bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-b overflow-hidden">
            <div className="relative flex">
                <div className="animate-marquee flex whitespace-nowrap py-2">
                    {duplicatedItems.map((item, index) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={index}
                                className="inline-flex items-center gap-2 px-6 border-r border-primary/10"
                            >
                                <Icon className={`h-4 w-4 ${item.iconColor}`} />
                                <span className="text-xs text-muted-foreground">{item.label}</span>
                                <span className="text-sm font-semibold">{item.name}</span>
                                <span className="text-xs bg-primary/10 px-2 py-0.5 rounded-full font-medium">
                                    {item.value}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
