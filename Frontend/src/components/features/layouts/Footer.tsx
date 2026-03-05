'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDomainTypes } from '@/hooks/useCachedCategories';

function BrandLogo({ className = 'h-6 w-6' }: { className?: string }) {
    return (
        <svg viewBox="0 0 32 32" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" className="fill-primary" />
            <path d="M8 12.5C8 10.567 9.567 9 11.5 9H16L12 16H16L10 23L12 17H8V12.5Z" fill="white" opacity="0.9" />
            <path d="M16 9H20.5C22.433 9 24 10.567 24 12.5V17H20L24 10L20 20H24L18 23L16 16L20 16L16 9Z" fill="white" opacity="0.6" />
        </svg>
    );
}

// Social icons as SVGs
function FacebookIcon() {
    return (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
    );
}

function DiscordIcon() {
    return (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
        </svg>
    );
}

function TwitterIcon() {
    return (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    );
}

export function Footer() {
    const pathname = usePathname();
    const locale = pathname?.startsWith('/vi') ? 'vi' : 'en';
    const { data: domainTypes } = useDomainTypes();
    const domains = Array.isArray(domainTypes) ? domainTypes.filter((dt: any) => dt.isActive) : [];

    return (
        <footer className="border-t bg-gradient-to-b from-background to-muted/30">
            <div className="container py-12 md:py-16">
                <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:gap-12">
                    {/* Brand */}
                    <div className="col-span-2 md:col-span-1">
                        <Link href="/" className="flex items-center gap-2 font-heading font-bold text-xl mb-4">
                            <BrandLogo className="h-8 w-8" /> DailyAcc247
                        </Link>
                        <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                            {locale === 'vi'
                                ? 'Marketplace hàng đầu cho tài khoản game, dịch vụ nạp game và CS2 Skins. Tin tưởng bởi hàng nghìn gamer.'
                                : 'Marketplace for Game Accounts, Top-up services and CS2 Skins. Trusted by thousands of gamers.'}
                        </p>

                        {/* Social Icons */}
                        <div className="flex items-center gap-3">
                            <a href="#" className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-200 hover:scale-110" aria-label="Facebook">
                                <FacebookIcon />
                            </a>
                            <a href="#" className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:bg-[#5865F2] hover:text-white transition-all duration-200 hover:scale-110" aria-label="Discord">
                                <DiscordIcon />
                            </a>
                            <a href="#" className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:bg-foreground hover:text-background transition-all duration-200 hover:scale-110" aria-label="Twitter/X">
                                <TwitterIcon />
                            </a>
                        </div>
                    </div>

                    {/* Shop Links */}
                    <div>
                        <h3 className="font-heading text-sm font-semibold mb-4 text-foreground">Shop</h3>
                        <ul className="space-y-2.5 text-sm text-muted-foreground">
                            {domains.map((dt: any) => (
                                <li key={dt.id}>
                                    <Link href={`/${locale === 'vi' ? dt.slugVi : dt.slugEn}`} className="hover:text-foreground transition-colors">
                                        {locale === 'vi' ? dt.nameVi : dt.nameEn}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support Links */}
                    <div>
                        <h3 className="font-heading text-sm font-semibold mb-4 text-foreground">{locale === 'vi' ? 'Hỗ Trợ' : 'Support'}</h3>
                        <ul className="space-y-2.5 text-sm text-muted-foreground">
                            <li><Link href={`/${locale}/contact`} className="hover:text-foreground transition-colors">{locale === 'vi' ? 'Liên hệ' : 'Contact Us'}</Link></li>
                            <li><Link href={`/${locale}/faq`} className="hover:text-foreground transition-colors">{locale === 'vi' ? 'Câu hỏi thường gặp' : 'FAQs'}</Link></li>
                            <li><Link href={`/${locale}/terms`} className="hover:text-foreground transition-colors">{locale === 'vi' ? 'Điều khoản' : 'Terms'}</Link></li>
                            <li><Link href={`/${locale}/privacy`} className="hover:text-foreground transition-colors">{locale === 'vi' ? 'Bảo mật' : 'Privacy'}</Link></li>
                        </ul>
                    </div>

                    {/* Payment & Trust */}
                    <div>
                        <h3 className="font-heading text-sm font-semibold mb-4 text-foreground">{locale === 'vi' ? 'Thanh toán' : 'Payment'}</h3>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {['PayOS', 'MoMo', 'Banking'].map((method) => (
                                <span key={method} className="inline-flex items-center px-3 py-1.5 rounded-lg bg-muted text-xs font-medium text-muted-foreground border border-border/50">
                                    {method}
                                </span>
                            ))}
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {(locale === 'vi'
                                ? ['SSL Bảo Mật', 'Bảo hành']
                                : ['SSL Secure', 'Warranty']
                            ).map((badge) => (
                                <span key={badge} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                    {badge}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-12 border-t pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
                    <p className="text-sm text-muted-foreground">
                        © {new Date().getFullYear()} DailyAcc247. All rights reserved.
                    </p>
                    <p className="text-xs text-muted-foreground/60">
                        {locale === 'vi' ? 'Giao hàng tự động 24/7 • Bảo hành trọn đời' : 'Automated 24/7 delivery • Lifetime warranty'}
                    </p>
                </div>
            </div>
        </footer>
    );
}
