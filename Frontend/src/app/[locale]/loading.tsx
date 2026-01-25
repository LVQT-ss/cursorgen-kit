import { ShieldCheck } from 'lucide-react';

export default function Loading() {
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-4 animate-pulse">
                <div className="rounded-full bg-primary/10 p-4">
                    <ShieldCheck className="h-12 w-12 text-primary" />
                </div>
                <div className="h-4 w-[200px] rounded bg-muted"></div>
                <div className="h-4 w-[150px] rounded bg-muted"></div>
            </div>
            <span className="sr-only">Loading...</span>
        </div>
    );
}
