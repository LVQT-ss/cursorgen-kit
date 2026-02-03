'use client';

import { motion } from 'framer-motion';
import { Key, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export function SoftwareKeysCard() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ y: -2, boxShadow: '0 12px 24px rgba(59, 130, 246, 0.15)' }}
            className="relative overflow-hidden rounded-lg lg:rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] border border-[#BFDBFE] p-2 lg:p-4 shadow-md h-full"
        >
            <div className="absolute -right-4 -bottom-4 w-16 lg:w-24 h-16 lg:h-24 bg-[#3B82F6]/15 rounded-full blur-xl pointer-events-none" />

            <Link href="/software" className="relative flex flex-col h-full">
                <div className="flex items-center gap-0.5 lg:gap-1 mb-1 lg:mb-2">
                    <CheckCircle className="w-2 h-2 lg:w-3 lg:h-3 text-[#3B82F6]" />
                    <span className="text-[7px] lg:text-[10px] font-bold text-[#1E40AF] uppercase">Licensed</span>
                </div>
                <div className="flex items-center gap-1.5 lg:gap-2 flex-1">
                    <div className="w-6 h-6 lg:w-10 lg:h-10 rounded-lg bg-white/80 flex items-center justify-center shadow-sm">
                        <Key className="w-3 h-3 lg:w-5 lg:h-5 text-[#3B82F6]" />
                    </div>
                    <div>
                        <h3 className="text-[9px] lg:text-sm font-bold text-[#1A1A1A]">Software</h3>
                        <p className="text-[7px] lg:text-xs text-[#1E40AF]">Keys</p>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
