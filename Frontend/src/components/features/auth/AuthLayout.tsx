import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
}

export function AuthLayout({ children, title }: AuthLayoutProps) {
    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="text-center space-y-2">
                    <Link href="/" className="inline-flex justify-center items-center gap-2 text-primary hover:opacity-80 transition-opacity">
                        <ShieldCheck className="h-10 w-10" />
                        <span className="text-2xl font-bold tracking-tight">DailyAcc247</span>
                    </Link>
                    <CardTitle className="text-xl font-medium pt-2">{title}</CardTitle>
                </CardHeader>
                <CardContent>
                    {children}
                </CardContent>
            </Card>
        </div>
    );
}
