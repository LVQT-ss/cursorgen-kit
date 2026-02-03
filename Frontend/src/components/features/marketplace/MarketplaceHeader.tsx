'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Clock, Users } from 'lucide-react';

export function MarketplaceHeader() {
    const [time, setTime] = useState('');
    const [online, setOnline] = useState(4231);

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            const hours = now.getUTCHours().toString().padStart(2, '0');
            const minutes = now.getUTCMinutes().toString().padStart(2, '0');
            setTime(`${hours}:${minutes}`);
        };

        updateTime();
        const interval = setInterval(updateTime, 1000);

        const onlineInterval = setInterval(() => {
            setOnline(prev => prev + Math.floor(Math.random() * 20) - 10);
        }, 5000);

        return () => {
            clearInterval(interval);
            clearInterval(onlineInterval);
        };
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full bg-white dark:bg-[#18181B] border-b border-[#E2E8F0] dark:border-[#27272A] transition-colors"
        >
            <div className="container py-1.5 lg:py-2.5">
                <div className="flex items-center justify-between">
                    {/* Left - Live Marketplace */}
                    <div className="flex items-center gap-1.5 lg:gap-2">
                        <div className="flex items-center gap-1 lg:gap-1.5 px-1.5 lg:px-3 py-0.5 lg:py-1 bg-[#EF4444]/10 rounded-full">
                            <span className="relative flex h-1.5 w-1.5 lg:h-2 lg:w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EF4444] opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 lg:h-2 lg:w-2 bg-[#EF4444]"></span>
                            </span>
                            <span className="text-[8px] lg:text-xs font-semibold text-[#EF4444]">LIVE</span>
                        </div>
                        <span className="hidden lg:inline text-xs font-medium text-[#1A1A1A] dark:text-white">Marketplace</span>
                    </div>

                    {/* Right - Server Time & Online Count */}
                    <div className="flex items-center gap-2 lg:gap-4">
                        <div className="flex items-center gap-1 lg:gap-1.5 text-[8px] lg:text-xs">
                            <Clock className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 text-[#94A3B8] dark:text-[#71717A]" />
                            <span className="text-[#94A3B8] dark:text-[#71717A]">Server:</span>
                            <span className="font-medium text-[#1A1A1A] dark:text-white">{time} UTC</span>
                        </div>
                        <div className="flex items-center gap-1 lg:gap-1.5 text-[8px] lg:text-xs">
                            <span className="relative flex h-1.5 w-1.5 lg:h-2 lg:w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 lg:h-2 lg:w-2 bg-[#10B981]"></span>
                            </span>
                            <span className="text-[#94A3B8] dark:text-[#71717A]">Online:</span>
                            <motion.span key={online} initial={{ opacity: 0.5 }} animate={{ opacity: 1 }} className="font-medium text-[#10B981]">
                                {online.toLocaleString()}
                            </motion.span>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
