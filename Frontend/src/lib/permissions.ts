/**
 * Shared permission utilities for Admin panel.
 *
 * Permission format:
 *   "key:view"  – read-only access
 *   "key:edit"  – read + write access
 *   "key"       – legacy full access (treated as view+edit)
 */

export function hasAccess(permissions: string[], key: string): boolean {
    return (
        permissions.includes(key) ||
        permissions.includes(`${key}:view`) ||
        permissions.includes(`${key}:edit`)
    );
}

export function canView(permissions: string[], key: string): boolean {
    return hasAccess(permissions, key);
}

export function canEdit(permissions: string[], key: string): boolean {
    return permissions.includes(key) || permissions.includes(`${key}:edit`);
}

export function hasAnyPermissionStartingWith(permissions: string[], prefix: string): boolean {
    return permissions.some(p => p === prefix || p.startsWith(`${prefix}:`) || p.startsWith(`${prefix}/`));
}

const ROUTE_PERMISSION_ORDER: { segment: string | null; key: string; href: string }[] = [
    { segment: null, key: 'dashboard', href: '/admin' },
    { segment: 'orders', key: 'orders', href: '/admin/orders' },
    { segment: 'products', key: 'products', href: '/admin/products' },
    { segment: 'inventory', key: 'inventory', href: '/admin/inventory' },
    { segment: 'domain-types', key: 'domain_types', href: '/admin/domain-types' },
    { segment: 'categories', key: 'categories', href: '/admin/categories' },
    { segment: 'services', key: 'services', href: '/admin/services' },
    { segment: 'skins', key: 'skins', href: '/admin/skins' },
    { segment: 'topup', key: 'topup_orders', href: '/admin/topup' },
    { segment: 'service-projects', key: 'service_projects', href: '/admin/service-projects' },
    { segment: 'withdraw', key: 'withdrawals', href: '/admin/withdraw' },
    { segment: 'refund-reports', key: 'refund_reports', href: '/admin/refund-reports' },
    { segment: 'users', key: 'users', href: '/admin/users' },
    { segment: 'blog', key: 'blog', href: '/admin/blog' },
    { segment: 'logs', key: 'logs', href: '/admin/logs' },
    { segment: 'chat', key: 'chat', href: '/admin/chat' },
    { segment: 'comments', key: 'comments', href: '/admin/comments' },
    { segment: 'settings', key: 'settings', href: '/admin/settings' },
    { segment: 'deposit-promotions', key: 'deposit_promotions', href: '/admin/deposit-promotions' },
    { segment: 'import', key: 'import', href: '/admin/import' },
];

export function getFirstPermittedRoute(permissions: string[]): string {
    for (const route of ROUTE_PERMISSION_ORDER) {
        if (route.key === 'services') {
            if (hasAnyPermissionStartingWith(permissions, 'services')) return route.href;
            continue;
        }
        if (route.key === 'chat') {
            if (hasAnyPermissionStartingWith(permissions, 'chat')) return route.href;
            continue;
        }
        if (hasAccess(permissions, route.key)) return route.href;
    }
    return '/admin';
}

export const PATH_PERMISSION_MAP: Record<string, string> = {
    'orders': 'orders',
    'products': 'products',
    'inventory': 'inventory',
    'domain-types': 'domain_types',
    'categories': 'categories',
    'services': 'services',
    'skins': 'skins',
    'topup': 'topup_orders',
    'service-projects': 'service_projects',
    'withdraw': 'withdrawals',
    'refund-reports': 'refund_reports',
    'users': 'users',
    'blog': 'blog',
    'logs': 'logs',
    'chat': 'chat',
    'comments': 'comments',
    'settings': 'settings',
    'deposit-promotions': 'deposit_promotions',
    'import': 'import',
    'access-control': '__super_admin_only__',
};

export function getRequiredPermission(pathname: string): string | null {
    const match = pathname.match(/\/admin\/([^/]+)/);
    if (!match) return 'dashboard';
    return PATH_PERMISSION_MAP[match[1]] || null;
}
