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
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { cn } from '@/lib/utils';

// Notification type icons
const TYPE_ICONS: Record<string, string> = {
    ORDER_CREATED: '🛒',
    PAYMENT_SUCCESS: '💳',
    ORDER_COMPLETED: '✅',
    ORDER_CANCELLED: '❌',
    ADMIN_NEW_ORDER: '🛒',
    CHAT_NEW_MESSAGE: '💬',
    REFUND_REQUEST: '💸',
};

export function NotificationDropdown() {
    const { notifications, unreadCount, markAsRead, markAllAsRead, isConnected } = useNotifications();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    <span className="sr-only">Notifications</span>
                    {unreadCount > 0 && (
                        <Badge
                            variant="destructive"
                            className="absolute -right-1 -top-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]"
                        >
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </Badge>
                    )}
                    {/* Connection indicator */}
                    <span
                        className={cn(
                            "absolute bottom-0 right-0 h-2 w-2 rounded-full border border-background",
                            isConnected ? "bg-green-500" : "bg-gray-400"
                        )}
                    />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80" align="end">
                <DropdownMenuLabel className="flex justify-between items-center">
                    <span className="flex items-center gap-2">
                        Thông báo
                        {unreadCount > 0 && (
                            <Badge variant="secondary" className="text-xs h-5">
                                {unreadCount} mới
                            </Badge>
                        )}
                    </span>
                    {unreadCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={markAllAsRead}
                            className="h-auto px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
                        >
                            Đánh dấu đã đọc
                        </Button>
                    )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <ScrollArea className="h-[350px]">
                    {notifications.length === 0 ? (
                        <div className="p-6 text-center text-sm text-muted-foreground">
                            <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            <p>Chưa có thông báo</p>
                        </div>
                    ) : (
                        notifications.slice(0, 20).map(notification => (
                            <DropdownMenuItem
                                key={notification.id}
                                className={cn(
                                    "cursor-pointer flex flex-col items-start gap-1 p-3 border-b border-border/50",
                                    !notification.isRead && "bg-primary/5"
                                )}
                                onClick={() => markAsRead(notification.id)}
                            >
                                <div className="flex justify-between w-full items-start">
                                    <span className={cn(
                                        "font-medium text-sm flex items-center gap-1.5",
                                        !notification.isRead && "text-primary"
                                    )}>
                                        <span className="text-base">
                                            {TYPE_ICONS[notification.type] || '🔔'}
                                        </span>
                                        {notification.titleVi || notification.titleEn}
                                    </span>
                                    {!notification.isRead && (
                                        <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-1" />
                                    )}
                                </div>
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                    {notification.messageVi || notification.messageEn}
                                </p>
                                <span className="text-[10px] text-muted-foreground">
                                    {formatDistanceToNow(new Date(notification.createdAt), {
                                        addSuffix: true,
                                        locale: vi
                                    })}
                                </span>
                            </DropdownMenuItem>
                        ))
                    )}
                </ScrollArea>
                {notifications.length > 20 && (
                    <>
                        <DropdownMenuSeparator />
                        <div className="p-2 text-center">
                            <Button variant="ghost" size="sm" className="text-xs w-full">
                                Xem tất cả thông báo
                            </Button>
                        </div>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
