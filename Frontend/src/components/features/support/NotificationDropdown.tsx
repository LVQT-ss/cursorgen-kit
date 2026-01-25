'use client';

import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuthStore } from '@/stores/auth.store';
import { useState } from 'react';

export function NotificationDropdown() {
    const { notifications } = useAuthStore();
    // Local state to simulate "read" status better for this mock
    const [readIds, setReadIds] = useState<Set<string>>(new Set());

    const unreadCount = (notifications || []).filter(n => !n.isRead && !readIds.has(n.id)).length;

    const handleMarkRead = (id: string) => {
        setReadIds(prev => new Set(prev).add(id));
    };

    const handleMarkAllRead = () => {
        const newSet = new Set(readIds);
        notifications.forEach(n => newSet.add(n.id));
        setReadIds(newSet);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    <span className="sr-only">Notifications</span>
                    {unreadCount > 0 && (
                        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-red-600 border-2 border-background" />
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80" align="end">
                <DropdownMenuLabel className="flex justify-between items-center">
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                        <Button variant="ghost" size="xs" onClick={handleMarkAllRead} className="h-auto px-2 py-1 text-xs">
                            Mark all read
                        </Button>
                    )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <ScrollArea className="h-[300px]">
                    {(notifications || []).length === 0 ? (
                        <div className="p-4 text-center text-sm text-muted-foreground">
                            No notifications
                        </div>
                    ) : (
                        (notifications || []).map(notification => (
                            <DropdownMenuItem key={notification.id} className="cursor-pointer flex flex-col items-start gap-1 p-3" onClick={() => handleMarkRead(notification.id)}>
                                <div className="flex justify-between w-full">
                                    <span className={`font-semibold text-sm ${!notification.isRead && !readIds.has(notification.id) ? 'text-primary' : ''}`}>
                                        {notification.title}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground">
                                        {new Date(notification.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                    {notification.message}
                                </p>
                            </DropdownMenuItem>
                        ))
                    )}
                </ScrollArea>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
