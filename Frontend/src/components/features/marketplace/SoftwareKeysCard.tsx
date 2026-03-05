'use client';

import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';

export function SoftwareKeysCard() {
    const locale = useLocale();
    const isVi = locale === 'vi';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ y: -3, boxShadow: '0 8px 25px hsla(250, 70%, 55%, 0.15)' }}
            className="relative overflow-hidden rounded-lg lg:rounded-2xl bg-card border border-border p-3 lg:p-5 h-full transition-all duration-300"
        >
            <div className="absolute -right-6 -bottom-6 w-20 lg:w-28 h-20 lg:h-28 rounded-full blur-2xl opacity-20 bg-violet-400 pointer-events-none" />

            <Link href="/keys" className="relative flex flex-col h-full justify-between">
                <div className="flex items-center gap-1 lg:gap-1.5 mb-1.5 lg:mb-2">
                    <CheckCircle className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 text-violet-500" />
                    <span className="text-[7px] lg:text-[10px] font-bold text-violet-500 uppercase tracking-wide">
                        {isVi ? 'Bản quyền' : 'Licensed'}
                    </span>
                </div>
                <div className="flex items-center gap-2 lg:gap-3 flex-1">
                    <div className="w-9 h-9 lg:w-12 lg:h-12 rounded-xl overflow-hidden shadow-lg shadow-violet-500/20">
                        <Image
                            src="/images/cards/software.png"
                            alt="Software"
                            width={48}
                            height={48}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div>
                        <h3 className="text-[10px] lg:text-sm font-bold font-heading text-foreground">
                            {isVi ? 'Phần Mềm' : 'Software'}
                        </h3>
                        <p className="text-[7px] lg:text-xs text-muted-foreground">
                            {isVi ? 'Key bản quyền' : 'License Keys'}
                        </p>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
