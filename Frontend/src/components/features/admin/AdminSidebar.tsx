'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Users,
    Settings,
    Gamepad2,
    Users2,
    Zap,
    ChevronDown,
    ChevronRight,
    Palette,
    PanelLeftClose,
    PanelLeft,
    Layers,
    FileText,
    MessageCircle,
    Shield,
    Gift,
    Download,
    Briefcase,
    RotateCcw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuthStore } from '@/stores/auth.store';
import { hasAccess, hasAnyPermissionStartingWith } from '@/lib/permissions';

interface NavItem {
    title: string;
    href: string;
    icon: any;
    key?: string; // Permission key (e.g., 'orders', 'products')
    children?: { title: string; href: string; icon: any; key?: string }[];
}

const allNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/admin',
        icon: LayoutDashboard,
        key: 'dashboard'
    },
    {
        title: 'Orders',
        href: '/admin/orders',
        icon: ShoppingBag,
        key: 'orders'
    },
    {
        title: 'Products',
        href: '/admin/products',
        icon: Package,
        key: 'products'
    },
    {
        title: 'Inventory',
        href: '/admin/inventory',
        icon: Package,
        key: 'inventory'
    },
    {
        title: 'Domain Types',
        href: '/admin/domain-types',
        icon: Layers,
        key: 'domain_types'
    },
    {
        title: 'Categories',
        href: '/admin/categories',
        icon: LayoutDashboard,
        key: 'categories'
    },
    {
        title: 'Services',
        href: '/admin/services',
        icon: Package,
        key: 'services', // Parent checks if ANY child is allowed
        children: [
            {
                title: 'All Services',
                href: '/admin/services',
                icon: Package,
                key: 'services', // Shown if any services:* permission
            },
            {
                title: 'Game Topup',
                href: '/admin/services?type=UID_ONLY',
                icon: Gamepad2,
                key: 'services:game_topup',
            },
            {
                title: 'Social Media',
                href: '/admin/services?type=LINK_ONLY',
                icon: Users2,
                key: 'services:social_media',
            },
            {
                title: 'Boosting',
                href: '/admin/services?type=CREDENTIALS',
                icon: Zap,
                key: 'services:boosting',
            },
        ],
    },
    {
        title: 'Skins',
        href: '/admin/skins',
        icon: Palette,
        key: 'skins'
    },
    {
        title: 'Services Order',
        href: '/admin/topup',
        icon: ShoppingBag,
        key: 'topup_orders',
        children: [
            {
                title: 'All Orders',
                href: '/admin/topup',
                icon: ShoppingBag,
            },
            {
                title: 'Game Topup',
                href: '/admin/topup?type=UID_ONLY',
                icon: Gamepad2,
            },
            {
                title: 'Social Media',
                href: '/admin/topup?type=LINK_ONLY',
                icon: Users2,
            },
            {
                title: 'Boosting',
                href: '/admin/topup?type=CREDENTIALS',
                icon: Zap,
            },
        ],
    },
    {
        title: 'Service Projects',
        href: '/admin/service-projects',
        icon: Briefcase,
        key: 'service_projects'
    },
    {
        title: 'Withdrawals',
        href: '/admin/withdraw',
        icon: ShoppingBag,
        key: 'withdrawals'
    },
    {
        title: 'Refund Reports',
        href: '/admin/refund-reports',
        icon: RotateCcw,
        key: 'refund_reports'
    },
    {
        title: 'Users',
        href: '/admin/users',
        icon: Users,
        key: 'users'
    },
    {
        title: 'News / Blog',
        href: '/admin/blog',
        icon: Package,
        key: 'blog'
    },
    {
        title: 'Activity Logs',
        href: '/admin/logs',
        icon: FileText,
        key: 'logs'
    },
    {
        title: 'Chat Support',
        href: '/admin/chat',
        icon: MessageCircle,
        key: 'chat'
    },
    {
        title: 'Reviews',
        href: '/admin/comments',
        icon: MessageCircle,
        key: 'comments'
    },
    {
        title: 'Settings',
        href: '/admin/settings',
        icon: Settings,
        key: 'settings'
    },
    {
        title: 'Deposit Promotions',
        href: '/admin/deposit-promotions',
        icon: Gift,
        key: 'deposit_promotions'
    },
    {
        title: 'Import Games',
        href: '/admin/import',
        icon: Download,
        key: 'import'
    },
];

interface AdminSidebarProps {
    collapsed?: boolean;
    onToggleCollapse?: () => void;
}

export function AdminSidebar({ collapsed = false, onToggleCollapse }: AdminSidebarProps) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set(['Services']));
    const { user } = useAuthStore();

    const navItems = useMemo(() => {
        if (!user) return [];

        // Super Admin sees everything
        if (user.role === 'SUPER_ADMIN') {
            return [
                ...allNavItems,
                {
                    title: 'Access Control',
                    href: '/admin/access-control',
                    icon: Shield,
                    key: 'access_control'
                }
            ];
        }

        const permissions = user.permissions || [];
        const visibleItems = allNavItems.filter(item => {
            if (!item.key) return true;

            if (item.key === 'chat') {
                return hasAnyPermissionStartingWith(permissions, 'chat');
            }

            if (item.key === 'services') {
                return hasAnyPermissionStartingWith(permissions, 'services');
            }

            // Refund reports: STAFF+ can access by role (backend enforces STAFF/ADMIN/SUPER_ADMIN)
            if (item.key === 'refund_reports') {
                return ['STAFF', 'ADMIN', 'SUPER_ADMIN'].includes(user?.role || '') || hasAccess(permissions, item.key);
            }

            return hasAccess(permissions, item.key);
        });

        return visibleItems;
    }, [user]);

    const toggleExpand = (title: string) => {
        if (collapsed) return; // Don't expand when collapsed
        const newSet = new Set(expandedItems);
        if (newSet.has(title)) {
            newSet.delete(title);
        } else {
            newSet.add(title);
        }
        setExpandedItems(newSet);
    };

    const isActive = (href: string) => {
        const [path, query] = href.split('?');
        const basePath = pathname.replace(/^\/(vi|en)/, '');

        if (query) {
            const params = new URLSearchParams(query);
            const type = params.get('type');
            return basePath === path && searchParams.get('type') === type;
        }
        return basePath === path && !searchParams.get('type');
    };

    return (
        <TooltipProvider delayDuration={0}>
            <div className={cn(
                "flex flex-col transition-all duration-300",
                collapsed ? "w-14" : "w-full"
            )}>
                {/* Collapse Toggle Button */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onToggleCollapse}
                    className="mb-4 self-end"
                >
                    {collapsed ? (
                        <PanelLeft className="h-4 w-4" />
                    ) : (
                        <PanelLeftClose className="h-4 w-4" />
                    )}
                </Button>

                <nav className="flex flex-col space-y-1">
                    {navItems.map((item) => (
                        <div key={item.href + item.title}>
                            {item.children ? (
                                // Parent with children - collapsible
                                <>
                                    {collapsed ? (
                                        // Collapsed mode - just icon with tooltip
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Link
                                                    href={item.href}
                                                    className={cn(
                                                        buttonVariants({ variant: 'ghost' }),
                                                        'w-full justify-center p-2',
                                                        pathname.includes(item.href.split('?')[0]) && 'bg-muted/50'
                                                    )}
                                                >
                                                    <item.icon className="h-4 w-4" />
                                                </Link>
                                            </TooltipTrigger>
                                            <TooltipContent side="right">
                                                {item.title}
                                            </TooltipContent>
                                        </Tooltip>
                                    ) : (
                                        // Expanded mode - full item with dropdown
                                        <>
                                            <button
                                                onClick={() => toggleExpand(item.title)}
                                                className={cn(
                                                    buttonVariants({ variant: 'ghost' }),
                                                    'w-full justify-between',
                                                    pathname.includes(item.href.split('?')[0]) && 'bg-muted/50'

                                                )}
                                            >
                                                <span className="flex items-center">
                                                    <item.icon className="mr-2 h-4 w-4" />
                                                    {item.title}
                                                </span>
                                                {expandedItems.has(item.title) ? (
                                                    <ChevronDown className="h-4 w-4" />
                                                ) : (
                                                    <ChevronRight className="h-4 w-4" />
                                                )}
                                            </button>
                                            {expandedItems.has(item.title) && (
                                                <div className="ml-4 mt-1 space-y-1 border-l pl-2">
                                                    {item.children
                                                        .filter((child) => {
                                                            if (user?.role === 'SUPER_ADMIN') return true;
                                                            if (!child.key) return true;
                                                            const perms = user?.permissions || [];
                                                            if (child.key === 'services') {
                                                                return hasAnyPermissionStartingWith(perms, 'services');
                                                            }
                                                            return hasAccess(perms, child.key);
                                                        })
                                                        .map((child) => (
                                                            <Link
                                                                key={child.href}
                                                                href={child.href}
                                                                className={cn(
                                                                    buttonVariants({ variant: 'ghost', size: 'sm' }),
                                                                    isActive(child.href)
                                                                        ? 'bg-muted hover:bg-muted'
                                                                        : 'hover:bg-transparent hover:underline',
                                                                    'justify-start w-full text-sm h-8'
                                                                )}
                                                            >
                                                                <child.icon className="mr-2 h-3 w-3" />
                                                                {child.title}
                                                            </Link>
                                                        ))}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </>
                            ) : (
                                // Regular item without children
                                collapsed ? (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Link
                                                href={item.href}
                                                className={cn(
                                                    buttonVariants({ variant: 'ghost' }),
                                                    isActive(item.href)
                                                        ? 'bg-muted hover:bg-muted'
                                                        : 'hover:bg-transparent hover:underline',
                                                    'justify-center w-full p-2'
                                                )}
                                            >
                                                <item.icon className="h-4 w-4" />
                                            </Link>
                                        </TooltipTrigger>
                                        <TooltipContent side="right">
                                            {item.title}
                                        </TooltipContent>
                                    </Tooltip>
                                ) : (
                                    <Link
                                        href={item.href}
                                        className={cn(
                                            buttonVariants({ variant: 'ghost' }),
                                            isActive(item.href)
                                                ? 'bg-muted hover:bg-muted'
                                                : 'hover:bg-transparent hover:underline',
                                            'justify-start w-full'
                                        )}
                                    >
                                        <item.icon className="mr-2 h-4 w-4" />
                                        {item.title}
                                    </Link>
                                )
                            )}
                        </div>
                    ))}
                </nav>
            </div>
        </TooltipProvider>
    );
}
