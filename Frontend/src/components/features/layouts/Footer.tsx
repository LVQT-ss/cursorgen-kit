import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export function Footer() {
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
                            <li><Link href="/accounts" className="hover:text-foreground">Game Accounts</Link></li>
                            <li><Link href="/topup" className="hover:text-foreground">Top Up</Link></li>
                            <li><Link href="/skins" className="hover:text-foreground">CS2 Skins</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium mb-4">Support</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li><Link href="/contact" className="hover:text-foreground">Contact Us</Link></li>
                            <li><Link href="/faq" className="hover:text-foreground">FAQs</Link></li>
                            <li><Link href="/terms" className="hover:text-foreground">Terms of Service</Link></li>
                            <li><Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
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
