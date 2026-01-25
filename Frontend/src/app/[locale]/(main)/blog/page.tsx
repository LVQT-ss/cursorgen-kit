import { Construction } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const metadata = {
    title: 'Blog | DailyAcc247',
    description: 'Latest news and updates from DailyAcc247',
};

export default function BlogPage() {
    return (
        <div className="container flex flex-col items-center justify-center py-20 text-center">
            <div className="rounded-full bg-muted p-6 mb-6">
                <Construction className="h-12 w-12 text-muted-foreground" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Blog Coming Soon</h1>
            <p className="text-muted-foreground max-w-[600px] mb-8">
                We are working hard to bring you the latest news, guides, and updates about game accounts and skins. Stay tuned!
            </p>
            <Link href="/">
                <Button>Return Home</Button>
            </Link>
        </div>
    );
}
