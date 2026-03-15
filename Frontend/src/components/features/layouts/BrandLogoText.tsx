'use client';

import { motion } from 'framer-motion';

const LETTERS = ['K', 'e', 'y', 'H', 'a', 'y'];

const containerVariants = {
    rest: {},
    hover: {
        transition: {
            staggerChildren: 0.06,
            delayChildren: 0,
        },
    },
};

const letterVariants = {
    rest: { y: 0 },
    hover: {
        y: [-40, 0],
        transition: {
            duration: 0.45,
            ease: [0.34, 1.56, 0.64, 1] as const,
        },
    },
};

interface BrandLogoTextProps {
    className?: string;
}

export function BrandLogoText({ className = '' }: BrandLogoTextProps) {
    return (
        <motion.span
            className={`inline-flex ${className}`}
            variants={containerVariants}
            initial="rest"
            whileHover="hover"
        >
            {LETTERS.map((letter, i) => (
                <motion.span
                    key={i}
                    variants={letterVariants}
                    className="inline-block"
                >
                    {letter}
                </motion.span>
            ))}
        </motion.span>
    );
}
