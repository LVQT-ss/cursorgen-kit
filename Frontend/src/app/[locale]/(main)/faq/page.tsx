import { HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const metadata = {
    title: 'FAQ | DailyAcc247',
    description: 'Frequently Asked Questions',
};

export default function FAQPage() {
    return (
        <div className="container flex flex-col items-center justify-center py-20 text-center">
            <div className="rounded-full bg-muted p-6 mb-6">
                <HelpCircle className="h-12 w-12 text-muted-foreground" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Frequently Asked Questions</h1>
            <p className="text-muted-foreground max-w-[600px] mb-8">
                Find answers to common questions about buying accounts, top-ups, and security.
            </p>
            <Link href="/">
                <Button>Return Home</Button>
            </Link>
        </div>
    );
}
