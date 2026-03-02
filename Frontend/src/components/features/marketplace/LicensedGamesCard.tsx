'use client';

import { motion } from 'framer-motion';
import { Gamepad2 } from 'lucide-react';
import Link from 'next/link';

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
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="rounded-lg lg:rounded-2xl bg-card border border-border p-3 lg:p-4 h-full transition-colors"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-2 lg:mb-3">
                <div className="flex items-center gap-1.5 lg:gap-2">
                    <Gamepad2 className="w-3 h-3 lg:w-4 lg:h-4 text-[#0EA5E9]" />
                    <h3 className="text-foreground text-[10px] lg:text-sm font-semibold">Game Bản Quyền</h3>
                </div>
                <span className="text-muted-foreground text-[8px] lg:text-xs">Best Price</span>
            </div>

            {/* Game List */}
            <div className="space-y-1.5 lg:space-y-2">
                {games.map((game) => {
                    return (
                        <Link key={game.name} href="/accounts/game-accounts">
                            <motion.div
                                whileHover={{ backgroundColor: 'var(--accent)' }}
                                className="flex items-center justify-between py-1 lg:py-1.5 px-1.5 lg:px-2 rounded-md cursor-pointer transition-colors"
                            >
                                <div className="flex items-center gap-1.5 lg:gap-2">
                                    <span className="w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full" style={{ backgroundColor: game.dotColor }} />
                                    <span className="text-foreground text-[9px] lg:text-sm">{game.name}</span>
                                </div>
                                <span className="text-[#10B981] text-[8px] lg:text-xs font-medium">{game.price}</span>
                            </motion.div>
                        </Link>
                    );
                })}
            </div>
        </motion.div>
    );
}
