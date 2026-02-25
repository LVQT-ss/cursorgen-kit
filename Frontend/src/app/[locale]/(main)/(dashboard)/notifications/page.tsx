'use client';

import { useNotificationsPage } from '@/hooks/useNotificationsPage';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useLocale } from 'next-intl';
import { Bell, CheckCheck, ChevronLeft, ChevronRight, ExternalLink, Inbox } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { vi as viLocale, enUS } from 'date-fns/locale';
import type { Notification } from '@/types';
import { useRouter } from 'next/navigation';

// Notification type icons & colors
const TYPE_CONFIG: Record<string, { icon: string; color: string }> = {
    ORDER_CREATED: { icon: '🛒', color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
    PAYMENT_SUCCESS: { icon: '💳', color: 'bg-green-500/10 text-green-600 dark:text-green-400' },
    ORDER_COMPLETED: { icon: '✅', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
    ORDER_CANCELLED: { icon: '❌', color: 'bg-red-500/10 text-red-600 dark:text-red-400' },
    ADMIN_NEW_ORDER: { icon: '🛒', color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' },
    CHAT_NEW_MESSAGE: { icon: '💬', color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400' },
    REFUND_REQUEST: { icon: '💸', color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400' },
    TOPUP_COMPLETED: { icon: '⚡', color: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400' },
    SKIN_TRADE_UPDATE: { icon: '🎮', color: 'bg-pink-500/10 text-pink-600 dark:text-pink-400' },
    WALLET_DEPOSIT: { icon: '💰', color: 'bg-teal-500/10 text-teal-600 dark:text-teal-400' },
};

const DEFAULT_CONFIG = { icon: '🔔', color: 'bg-gray-500/10 text-gray-600 dark:text-gray-400' };

// i18n
const texts = {
    vi: {
        title: 'Thông báo',
        subtitle: 'Tất cả thông báo của bạn',
        markAllRead: 'Đọc tất cả',
        noNotifications: 'Chưa có thông báo nào',
        noNotificationsDesc: 'Khi bạn nhận được thông báo, chúng sẽ xuất hiện ở đây.',
        unread: 'chưa đọc',
        page: 'Trang',
        previous: 'Trước',
        next: 'Tiếp',
    },
    en: {
        title: 'Notifications',
        subtitle: 'All your notifications',
        markAllRead: 'Mark all read',
        noNotifications: 'No notifications yet',
        noNotificationsDesc: 'When you receive notifications, they will appear here.',
        unread: 'unread',
        page: 'Page',
        previous: 'Previous',
        next: 'Next',
    },
};


// Build the link URL based on notification type and its data payload
function getNotificationLink(notification: Notification, locale: string): string | null {
    const data = notification.data as Record<string, any> | undefined;
    if (!data) return null;

    switch (notification.type) {
        case 'ORDER_CREATED':
        case 'PAYMENT_SUCCESS':
        case 'ORDER_COMPLETED':
        case 'ORDER_CANCELLED':
            if (data.orderNumber) return `/${locale}/orders`;
            return null;

        case 'ADMIN_NEW_ORDER':
            if (data.orderNumber) return `/${locale}/admin/orders`;
            return null;

        case 'CHAT_NEW_MESSAGE':
            if (data.conversationId) return `/${locale}/admin/chat`;
            return null;

        case 'TOPUP_COMPLETED':
            return `/${locale}/topup-requests`;

        case 'SKIN_TRADE_UPDATE':
            return `/${locale}/skin-requests`;

        case 'WALLET_DEPOSIT':
        case 'REFUND_REQUEST':
            return `/${locale}/wallet`;

        default:
            return null;
    }
}

function NotificationItem({
    notification,
    locale,
    onMarkAsRead,
}: {
    notification: Notification;
    locale: 'vi' | 'en';
    onMarkAsRead: (id: string) => void;
}) {
    const router = useRouter();
    const dateLocale = locale === 'vi' ? viLocale : enUS;
    const config = TYPE_CONFIG[notification.type] || DEFAULT_CONFIG;
    const link = getNotificationLink(notification, locale);

    const title = locale === 'vi'
        ? (notification.titleVi || notification.titleEn)
        : (notification.titleEn || notification.titleVi);

    const message = locale === 'vi'
        ? (notification.messageVi || notification.messageEn)
        : (notification.messageEn || notification.messageVi);

    const handleClick = () => {
        // Mark as read first
        if (!notification.isRead) {
            onMarkAsRead(notification.id);
        }
        // Navigate if link available
        if (link) {
            router.push(link);
        }
    };

    return (
        <div
            className={cn(
                'group relative flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border transition-all duration-200 cursor-pointer',
                notification.isRead
                    ? 'bg-background border-border/50 hover:bg-muted/50'
                    : 'bg-primary/[0.03] border-primary/20 hover:bg-primary/[0.06] shadow-sm'
            )}
            onClick={handleClick}
        >
            {/* Icon */}
            <div className={cn(
                'flex items-center justify-center flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full text-lg sm:text-xl',
                config.color
            )}>
                {config.icon}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <h4 className={cn(
                        'text-sm sm:text-base font-medium leading-snug',
                        !notification.isRead && 'text-primary font-semibold'
                    )}>
                        {title}
                    </h4>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                        {link && (
                            <ExternalLink className="h-3 w-3 text-muted-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                        {!notification.isRead && (
                            <span className="h-2.5 w-2.5 rounded-full bg-primary mt-0.5 animate-pulse" />
                        )}
                    </div>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1 line-clamp-2">
                    {message}
                </p>
                <span className="text-[10px] sm:text-xs text-muted-foreground/70 mt-1 sm:mt-1.5 block">
                    {formatDistanceToNow(new Date(notification.createdAt), {
                        addSuffix: true,
                        locale: dateLocale,
                    })}
                </span>
            </div>
        </div>
    );
}


export default function NotificationsPage() {
    const locale = useLocale() as 'vi' | 'en';
    const t = texts[locale] || texts.en;

    const {
        notifications,
        unreadCount,
        totalPages,
        page,
        setPage,
        isLoading,
        isFetching,
        markAsRead,
        markAllAsRead,
        isMarkingAllRead,
    } = useNotificationsPage();

    // Loading skeleton
    if (isLoading) {
        return (
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-medium">{t.title}</h3>
                    <p className="text-sm text-muted-foreground">{t.subtitle}</p>
                </div>
                <div className="space-y-3">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="flex gap-4 p-4 rounded-lg border">
                            <Skeleton className="h-12 w-12 rounded-full flex-shrink-0" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-3 w-full" />
                                <Skeleton className="h-3 w-1/4" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                <div>
                    <h3 className="text-lg font-medium flex items-center gap-2">
                        <Bell className="h-5 w-5" />
                        {t.title}
                        {unreadCount > 0 && (
                            <Badge variant="destructive" className="ml-1 text-xs">
                                {unreadCount} {t.unread}
                            </Badge>
                        )}
                    </h3>
                    <p className="text-sm text-muted-foreground">{t.subtitle}</p>
                </div>

                {unreadCount > 0 && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => markAllAsRead()}
                        disabled={isMarkingAllRead}
                        className="self-start sm:self-auto"
                    >
                        <CheckCheck className="h-4 w-4 mr-2" />
                        {t.markAllRead}
                    </Button>
                )}
            </div>

            {/* Notifications List */}
            <div className={cn('space-y-2 sm:space-y-3', isFetching && 'opacity-60 pointer-events-none')}>
                {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                            <Inbox className="h-8 w-8 text-muted-foreground/50" />
                        </div>
                        <h4 className="text-base font-medium text-muted-foreground">{t.noNotifications}</h4>
                        <p className="text-sm text-muted-foreground/70 mt-1 max-w-sm">
                            {t.noNotificationsDesc}
                        </p>
                    </div>
                ) : (
                    notifications.map((notification: Notification) => (
                        <NotificationItem
                            key={notification.id}
                            notification={notification}
                            locale={locale}
                            onMarkAsRead={markAsRead}
                        />
                    ))
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page <= 1 || isFetching}
                        onClick={() => setPage(p => p - 1)}
                    >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        {t.previous}
                    </Button>
                    <span className="text-sm text-muted-foreground px-3">
                        {t.page} {page} / {totalPages}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= totalPages || isFetching}
                        onClick={() => setPage(p => p + 1)}
                    >
                        {t.next}
                        <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                </div>
            )}
        </div>
    );
}
