import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const metadata = {
    title: 'Contact Us | DailyAcc247',
    description: 'Get in touch with our support team',
};

export default function ContactPage() {
    return (
        <div className="container flex flex-col items-center justify-center py-20 text-center">
            <div className="rounded-full bg-muted p-6 mb-6">
                <Mail className="h-12 w-12 text-muted-foreground" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Contact Us</h1>
            <p className="text-muted-foreground max-w-[600px] mb-8">
                Need help? Our support team is available 24/7 via live chat or email.
            </p>
            <div className="flex gap-4">
                <Link href="/">
                    <Button variant="outline">Return Home</Button>
                </Link>
                <Button>Start Live Chat</Button>
            </div>
        </div>
    );
}
