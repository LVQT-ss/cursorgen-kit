'use client';

import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useDomainTypes } from '@/hooks/useCachedCategories';

export function Footer() {
    const pathname = usePathname();
    const locale = pathname?.startsWith('/vi') ? 'vi' : 'en';
    const { data: domainTypes } = useDomainTypes();
    const domains = Array.isArray(domainTypes) ? domainTypes.filter((dt: any) => dt.isActive) : [];

    return (
        <footer className="border-t bg-muted/20">
            <div className="container py-10 md:py-12">
                <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                    <div className="col-span-2 md:col-span-1">
                        <Link href="/" className="flex items-center gap-2 font-bold text-xl mb-4">
                            <ShieldCheck className="h-6 w-6" /> DailyAcc247
                        </Link>
                        <p className="text-sm text-muted-foreground">
                            Marketplace for Game Accounts, Top-up services and CS2 Skins. Trusted by thousands of gamers.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium mb-4">Shop</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            {domains.map((dt: any) => (
                                <li key={dt.id}>
                                    <Link href={`/${locale === 'vi' ? dt.slugVi : dt.slugEn}`} className="hover:text-foreground">
                                        {locale === 'vi' ? dt.nameVi : dt.nameEn}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium mb-4">{locale === 'vi' ? 'Hỗ Trợ' : 'Support'}</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li><Link href={`/${locale}/contact`} className="hover:text-foreground">{locale === 'vi' ? 'Liên hệ' : 'Contact Us'}</Link></li>
                            <li><Link href={`/${locale}/faq`} className="hover:text-foreground">{locale === 'vi' ? 'Câu hỏi thường gặp' : 'FAQs'}</Link></li>
                            <li><Link href={`/${locale}/terms`} className="hover:text-foreground">{locale === 'vi' ? 'Điều khoản dịch vụ' : 'Terms of Service'}</Link></li>
                            <li><Link href={`/${locale}/privacy`} className="hover:text-foreground">{locale === 'vi' ? 'Chính sách bảo mật' : 'Privacy Policy'}</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium mb-4">Social</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li><a href="#" className="hover:text-foreground">Facebook</a></li>
                            <li><a href="#" className="hover:text-foreground">Discord</a></li>
                            <li><a href="#" className="hover:text-foreground">Twitter</a></li>
                        </ul>
                    </div>
                </div>

                <div className="mt-10 border-t pt-6 text-center text-sm text-muted-foreground">
                    © {new Date().getFullYear()} DailyAcc247. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
