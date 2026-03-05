'use client';

import { motion } from 'framer-motion';
import { Gamepad2 } from 'lucide-react';
import Link from 'next/link';
import { useLocale } from 'next-intl';

interface GameItem {
    name: string;
    price: string;
    dotColor: string;
}

const games: GameItem[] = [
    { name: 'GTA V Premium', price: '99k', dotColor: '#EF4444' },
    { name: 'Rust Account', price: '149k', dotColor: '#F59E0B' },
    { name: 'CSGO Prime', price: '79k', dotColor: '#0EA5E9' },
];

export function LicensedGamesCard() {
    const locale = useLocale();
    const isVi = locale === 'vi';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ y: -2, boxShadow: '0 6px 20px hsla(210, 85%, 55%, 0.1)' }}
            className="rounded-lg lg:rounded-2xl bg-card border border-border p-3 lg:p-5 h-full transition-all duration-300"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-2 lg:mb-3">
                <div className="flex items-center gap-1.5 lg:gap-2">
                    <div className="w-5 h-5 lg:w-7 lg:h-7 rounded-lg bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center">
                        <Gamepad2 className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 text-white" />
                    </div>
                    <h3 className="text-foreground text-[10px] lg:text-sm font-bold font-heading">
                        {isVi ? 'Game Bản Quyền' : 'Licensed Games'}
                    </h3>
                </div>
                <span className="text-muted-foreground text-[8px] lg:text-xs">
                    {isVi ? 'Giá tốt' : 'Best Price'}
                </span>
            </div>

            {/* Game List */}
            <div className="space-y-1 lg:space-y-1.5">
                {games.map((game) => (
                    <Link key={game.name} href="/accounts/game-accounts">
                        <motion.div
                            whileHover={{ backgroundColor: 'var(--accent)', x: 2 }}
                            className="flex items-center justify-between py-1.5 lg:py-2 px-2 lg:px-2.5 rounded-lg cursor-pointer transition-colors"
                        >
                            <div className="flex items-center gap-2 lg:gap-2.5">
                                <span className="w-2 h-2 lg:w-2.5 lg:h-2.5 rounded-full shadow-sm" style={{ backgroundColor: game.dotColor }} />
                                <span className="text-foreground text-[9px] lg:text-sm font-medium">{game.name}</span>
                            </div>
                            <span className="text-emerald-600 dark:text-emerald-400 text-[8px] lg:text-xs font-semibold">{game.price}</span>
                        </motion.div>
                    </Link>
                ))}
            </div>
        </motion.div>
    );
}
