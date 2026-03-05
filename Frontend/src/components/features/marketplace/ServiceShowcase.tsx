'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import {
      Bot, Music2, Gamepad2, Shield, CreditCard, Code2,
      Users, KeyRound, Palette, Headset, Gift, TrendingUp,
      Swords, Key, Instagram,
} from 'lucide-react';

interface ServiceItem {
      icon: typeof Bot;
      nameVi: string;
      nameEn: string;
      descVi: string;
      descEn: string;
      href: string;
      color: string;
      bgColor: string;
}

const services: ServiceItem[] = [
      {
            icon: Bot,
            nameVi: 'Tài Khoản AI',
            nameEn: 'AI Accounts',
            descVi: 'ChatGPT, Claude, Gemini, Perplexity',
            descEn: 'ChatGPT, Claude, Gemini, Perplexity',
            href: '/accounts/ai-accounts',
            color: '#10B981',
            bgColor: 'rgba(16, 185, 129, 0.08)',
      },
      {
            icon: Gamepad2,
            nameVi: 'Tài Khoản Game',
            nameEn: 'Game Accounts',
            descVi: 'Acc game offline Steam, LOL, GTA',
            descEn: 'Steam offline accounts, LOL, GTA',
            href: '/accounts/game-accounts',
            color: '#0EA5E9',
            bgColor: 'rgba(14, 165, 233, 0.08)',
      },
      {
            icon: Key,
            nameVi: 'CD Key Game',
            nameEn: 'Game CD Keys',
            descVi: 'Key Steam chính chủ, tự redeem',
            descEn: 'Genuine Steam keys, self-redeem',
            href: '/accounts/game-steam-keys',
            color: '#7C3AED',
            bgColor: 'rgba(124, 58, 237, 0.08)',
      },
      {
            icon: Headset,
            nameVi: 'Acc Reroll',
            nameEn: 'Reroll Accounts',
            descVi: 'Genshin, HSR, Wuthering Waves 50+',
            descEn: 'Genshin, HSR, Wuthering Waves 50+',
            href: '/accounts/reroll-accounts',
            color: '#14B8A6',
            bgColor: 'rgba(20, 184, 166, 0.08)',
      },
      {
            icon: CreditCard,
            nameVi: 'Nạp Game',
            nameEn: 'Game Top-up',
            descVi: 'Nạp tự động: RP, UC, Diamond',
            descEn: 'Auto top-up: RP, UC, Diamond',
            href: '/topup',
            color: '#EF4444',
            bgColor: 'rgba(239, 68, 68, 0.08)',
      },
      {
            icon: Swords,
            nameVi: 'Cày Thuê CS2',
            nameEn: 'CS2 Boosting',
            descVi: 'Armory Pass, Level, Badge, Coin',
            descEn: 'Armory Pass, Level, Badge, Coin',
            href: '/topup',
            color: '#DC2626',
            bgColor: 'rgba(220, 38, 38, 0.08)',
      },
      {
            icon: Gift,
            nameVi: 'Gift Card',
            nameEn: 'Gift Cards',
            descVi: 'Steam Wallet, Google Play, iTunes',
            descEn: 'Steam Wallet, Google Play, iTunes',
            href: '/gift-cards',
            color: '#F97316',
            bgColor: 'rgba(249, 115, 22, 0.08)',
      },
      {
            icon: Users,
            nameVi: 'Dịch Vụ Facebook',
            nameEn: 'Facebook Services',
            descVi: 'Like, Follow, Kháng page, Lấy acc',
            descEn: 'Likes, Follows, Page appeal, Recovery',
            href: '/services/facebook-services',
            color: '#3B82F6',
            bgColor: 'rgba(59, 130, 246, 0.08)',
      },
      {
            icon: Instagram,
            nameVi: 'TikTok & Instagram',
            nameEn: 'TikTok & Instagram',
            descVi: 'Tăng Follow, Like, View, Comment',
            descEn: 'Boost Follow, Like, View, Comment',
            href: '/services/tiktok-services',
            color: '#E11D48',
            bgColor: 'rgba(225, 29, 72, 0.08)',
      },
      {
            icon: Palette,
            nameVi: 'Thiết Kế & Sáng Tạo',
            nameEn: 'Design & Creative',
            descVi: 'Canva Pro, Adobe CC, Figma, CapCut',
            descEn: 'Canva Pro, Adobe CC, Figma, CapCut',
            href: '/accounts/licensed-tools',
            color: '#EC4899',
            bgColor: 'rgba(236, 72, 153, 0.08)',
      },
      {
            icon: Music2,
            nameVi: 'Streaming & Giải Trí',
            nameEn: 'Streaming & Media',
            descVi: 'Spotify, Netflix, YouTube, Disney+',
            descEn: 'Spotify, Netflix, YouTube, Disney+',
            href: '/accounts/streaming-accounts',
            color: '#8B5CF6',
            bgColor: 'rgba(139, 92, 246, 0.08)',
      },
      {
            icon: Shield,
            nameVi: 'VPN & Bảo Mật',
            nameEn: 'VPN & Security',
            descVi: 'NordVPN, ExpressVPN, Surfshark',
            descEn: 'NordVPN, ExpressVPN, Surfshark',
            href: '/accounts/vpn-security',
            color: '#F59E0B',
            bgColor: 'rgba(245, 158, 11, 0.08)',
      },
      {
            icon: KeyRound,
            nameVi: 'Key Bản Quyền',
            nameEn: 'License Keys',
            descVi: 'Windows 10/11, Office 365',
            descEn: 'Windows 10/11, Office 365',
            href: '/accounts/license-keys',
            color: '#6366F1',
            bgColor: 'rgba(99, 102, 241, 0.08)',
      },
      {
            icon: Code2,
            nameVi: 'Làm Website',
            nameEn: 'Web Development',
            descVi: 'Web, App Mobile, Fix Code AI',
            descEn: 'Web, Mobile App, AI Code Fix',
            href: '/web-development',
            color: '#06B6D4',
            bgColor: 'rgba(6, 182, 212, 0.08)',
      },
      {
            icon: TrendingUp,
            nameVi: 'CS2 Skins',
            nameEn: 'CS2 Skins',
            descVi: 'Mua bán skin CS2 0% phí',
            descEn: 'Buy & sell CS2 skins 0% fee',
            href: '/skins/marketplace',
            color: '#D97706',
            bgColor: 'rgba(217, 119, 6, 0.08)',
      },
];

const containerVariants = {
      hidden: {},
      show: {
            transition: {
                  staggerChildren: 0.04,
            },
      },
};

const itemVariants = {
      hidden: { opacity: 0, y: 16 },
      show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export function ServiceShowcase() {
      const locale = useLocale();
      const isVi = locale === 'vi';

      return (
            <motion.section
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.15 }}
                  className="mt-6 lg:mt-10"
            >
                  {/* Section Header */}
                  <div className="flex items-center justify-between mb-4 lg:mb-6">
                        <div>
                              <h2 className="text-xl lg:text-2xl font-bold font-heading tracking-tight">
                                    {isVi ? '🛍️ Tất Cả Dịch Vụ' : '🛍️ All Services'}
                              </h2>
                              <p className="text-sm text-muted-foreground mt-0.5">
                                    {isVi ? 'Khám phá toàn bộ dịch vụ của DailyAcc247' : 'Explore all DailyAcc247 services'}
                              </p>
                        </div>
                  </div>

                  {/* Services Grid */}
                  <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 lg:gap-3"
                  >
                        {services.map((service) => {
                              const Icon = service.icon;
                              return (
                                    <motion.div key={service.nameEn} variants={itemVariants}>
                                          <Link href={service.href}>
                                                <motion.div
                                                      whileHover={{ y: -4, scale: 1.02 }}
                                                      whileTap={{ scale: 0.98 }}
                                                      className="group relative flex flex-col items-center text-center p-4 lg:p-5 rounded-2xl bg-card border border-border/50 hover:border-transparent transition-all duration-300 cursor-pointer overflow-hidden"
                                                      style={{
                                                            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                                                      }}
                                                      onMouseEnter={(e) => {
                                                            const el = e.currentTarget;
                                                            el.style.boxShadow = `0 8px 32px ${service.color}18, 0 2px 8px ${service.color}12`;
                                                            el.style.borderColor = `${service.color}30`;
                                                      }}
                                                      onMouseLeave={(e) => {
                                                            const el = e.currentTarget;
                                                            el.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)';
                                                            el.style.borderColor = 'transparent';
                                                      }}
                                                >
                                                      {/* Ambient glow on hover */}
                                                      <div
                                                            className="absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none"
                                                            style={{ backgroundColor: service.color }}
                                                      />

                                                      {/* Icon */}
                                                      <div
                                                            className="w-11 h-11 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center mb-2.5 transition-transform duration-300 group-hover:scale-110"
                                                            style={{ backgroundColor: service.bgColor }}
                                                      >
                                                            <Icon
                                                                  className="w-5 h-5 lg:w-5.5 lg:h-5.5 transition-colors"
                                                                  style={{ color: service.color }}
                                                            />
                                                      </div>

                                                      {/* Name */}
                                                      <h3 className="text-xs lg:text-sm font-bold font-heading text-foreground leading-tight mb-0.5">
                                                            {isVi ? service.nameVi : service.nameEn}
                                                      </h3>

                                                      {/* Description */}
                                                      <p className="text-[10px] lg:text-xs text-muted-foreground line-clamp-1">
                                                            {isVi ? service.descVi : service.descEn}
                                                      </p>
                                                </motion.div>
                                          </Link>
                                    </motion.div>
                              );
                        })}
                  </motion.div>
            </motion.section>
      );
}
