'use client';

import { useEffect } from 'react';
import { syncManager } from '@/lib/sync/SyncManager';

export function InitSync() {
    useEffect(() => {
        // Initialize sync process on app mount
        syncManager.init();
    }, []);

    return null; // Renderless component
}
