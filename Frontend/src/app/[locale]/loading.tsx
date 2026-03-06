'use client';

import Lottie from 'lottie-react';
import { useEffect, useState } from 'react';

export default function Loading() {
    const [animationData, setAnimationData] = useState<any>(null);

    useEffect(() => {
        fetch('/Unlock.json')
            .then(res => res.json())
            .then(data => setAnimationData(data))
            .catch(() => { });
    }, []);

    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-3">
                {animationData ? (
                    <Lottie
                        animationData={animationData}
                        loop={true}
                        autoplay={true}
                        style={{ width: 120, height: 120 }}
                    />
                ) : (
                    /* Fallback while Lottie loads */
                    <div className="w-[120px] h-[120px] flex items-center justify-center">
                        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                    </div>
                )}
                <p className="text-sm font-medium text-muted-foreground animate-pulse">
                    Đang tải...
                </p>
            </div>
            <span className="sr-only">Loading...</span>
        </div>
    );
}
