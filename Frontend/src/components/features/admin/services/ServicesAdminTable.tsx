
'use client';

import { useState, useMemo, Fragment, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminServicesApi } from '@/lib/api/admin/services.api';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import { Edit, Trash2, Search, Gamepad2, Users, Zap, HelpCircle, ChevronRight, ChevronDown, Plus, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

// Helper to categorize services by inputType
const getCategoryInfo = (inputType: string) => {
    switch (inputType) {
        case 'UID_ONLY':
            return { label: 'Game Topup', icon: Gamepad2, color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' };
        case 'LINK_ONLY':
            return { label: 'Social MXH', icon: Users, color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300' };
        case 'CREDENTIALS':
            return { label: 'Boosting', icon: Zap, color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300' };
        default:
            return { label: 'Other', icon: HelpCircle, color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300' };
    }
};

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

export function ServicesAdminTable({
    onEdit,
    onEditPricing,
    initialTypeFilter = 'ALL'
}: {
    onEdit: (service: any) => void;
    onEditPricing?: (service: any) => void;
    initialTypeFilter?: string;
}) {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState<string>(initialTypeFilter);
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

    // Sync typeFilter with URL params when navigating via sidebar
    useEffect(() => {
        setTypeFilter(initialTypeFilter);
    }, [initialTypeFilter]);

    const { data: services, isLoading } = useQuery({
        queryKey: ['admin-services'],
        queryFn: adminServicesApi.getAll,
    });

    const toggleStatusMutation = useMutation({
        mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
            adminServicesApi.update(id, { isActive }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-services'] });
            toast.success('Service status updated');
        },
        onError: () => toast.error('Failed to update status'),
    });

    const deleteMutation = useMutation({
        mutationFn: adminServicesApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-services'] });
            toast.success('Service deleted');
        },
        onError: () => toast.error('Failed to delete service'),
    });

    const rawList = Array.isArray(services) ? services : [];

    // Filter logic
    const filteredList = useMemo(() => {
        return rawList.filter((service: any) => {
            if (typeFilter !== 'ALL' && service.inputType !== typeFilter) return false;
            if (search) {
                const searchLower = search.toLowerCase();
                const matchName = service.nameVi?.toLowerCase().includes(searchLower) ||
                    service.nameEn?.toLowerCase().includes(searchLower);
                const matchCode = service.gameCode?.toLowerCase().includes(searchLower);
                if (!matchName && !matchCode) return false;
            }
            return true;
        });
    }, [rawList, typeFilter, search]);

    // Stats for summary
    const stats = useMemo(() => ({
        total: rawList.length,
        topup: rawList.filter((s: any) => s.inputType === 'UID_ONLY').length,
        social: rawList.filter((s: any) => s.inputType === 'LINK_ONLY').length,
        boosting: rawList.filter((s: any) => s.inputType === 'CREDENTIALS').length,
        other: rawList.filter((s: any) => !['UID_ONLY', 'LINK_ONLY', 'CREDENTIALS'].includes(s.inputType)).length,
    }), [rawList]);

    // Toggle expand
    const toggleExpand = (id: string) => {
        setExpandedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    return (
        <div className="space-y-4">
            {/* Stats Summary */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div className="p-3 rounded-lg border bg-card">
                    <div className="text-2xl font-bold">{stats.total}</div>
                    <div className="text-xs text-muted-foreground">Total Services</div>
                </div>
                <div className="p-3 rounded-lg border bg-blue-50 dark:bg-blue-950">
                    <div className="text-2xl font-bold text-blue-600">{stats.topup}</div>
                    <div className="text-xs text-blue-600">Game Topup</div>
                </div>
                <div className="p-3 rounded-lg border bg-purple-50 dark:bg-purple-950">
                    <div className="text-2xl font-bold text-purple-600">{stats.social}</div>
                    <div className="text-xs text-purple-600">Social MXH</div>
                </div>
                <div className="p-3 rounded-lg border bg-orange-50 dark:bg-orange-950">
                    <div className="text-2xl font-bold text-orange-600">{stats.boosting}</div>
                    <div className="text-xs text-orange-600">Boosting</div>
                </div>
                <div className="p-3 rounded-lg border bg-gray-50 dark:bg-gray-950">
                    <div className="text-2xl font-bold text-gray-600">{stats.other}</div>
                    <div className="text-xs text-gray-600">Other</div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by name or game code..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ALL">All Types</SelectItem>
                        <SelectItem value="UID_ONLY">🎮 Game Topup</SelectItem>
                        <SelectItem value="LINK_ONLY">👥 Social MXH</SelectItem>
                        <SelectItem value="CREDENTIALS">⚡ Boosting</SelectItem>
                        <SelectItem value="OTHER">❓ Other</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Table */}
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[40px]"></TableHead>
                            <TableHead>Image</TableHead>
                            <TableHead>Service</TableHead>
                            <TableHead>Code</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Pricing</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center h-24">Loading services...</TableCell>
                            </TableRow>
                        ) : filteredList.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                                    {rawList.length > 0 ? 'No services match filters.' : 'No services found.'}
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredList.map((service: any) => {
                                const catInfo = getCategoryInfo(service.inputType);
                                const IconComponent = catInfo.icon;
                                const isExpanded = expandedIds.has(service.id);
                                const pricingOptions = service.pricingOptions || [];
                                const hasPricing = pricingOptions.length > 0;

                                return (
                                    <Fragment key={service.id}>
                                        {/* Main Row */}
                                        <TableRow className={isExpanded ? 'bg-muted/50' : ''}>
                                            <TableCell>
                                                {hasPricing ? (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 w-6 p-0"
                                                        onClick={() => toggleExpand(service.id)}
                                                    >
                                                        {isExpanded ? (
                                                            <ChevronDown className="h-4 w-4" />
                                                        ) : (
                                                            <ChevronRight className="h-4 w-4" />
                                                        )}
                                                    </Button>
                                                ) : (
                                                    <div className="h-6 w-6" />
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {service.image ? (
                                                    <img src={service.image} alt={service.nameVi} className="h-10 w-10 object-cover rounded" />
                                                ) : (
                                                    <div className="h-10 w-10 bg-muted rounded flex items-center justify-center text-xs">No Img</div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{service.nameVi}</span>
                                                    <span className="text-xs text-muted-foreground">{service.nameEn}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-mono text-xs">{service.gameCode}</TableCell>
                                            <TableCell>
                                                <Badge className={`${catInfo.color} gap-1`}>
                                                    <IconComponent className="h-3 w-3" />
                                                    {catInfo.label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {hasPricing ? (
                                                    <Badge variant="outline" className="gap-1 cursor-pointer" onClick={() => toggleExpand(service.id)}>
                                                        <DollarSign className="h-3 w-3" />
                                                        {pricingOptions.length} options
                                                    </Badge>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">No pricing</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Switch
                                                    checked={service.isActive}
                                                    onCheckedChange={(checked) => toggleStatusMutation.mutate({ id: service.id, isActive: checked })}
                                                />
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button size="sm" variant="ghost" onClick={() => onEdit(service)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => {
                                                        if (confirm('Are you sure you want to delete this service?')) {
                                                            deleteMutation.mutate(service.id);
                                                        }
                                                    }}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>

                                        {/* Expanded Pricing Rows */}
                                        {isExpanded && hasPricing && (
                                            <>
                                                {pricingOptions.map((option: any, idx: number) => (
                                                    <TableRow key={`${service.id}-pricing-${idx}`} className="bg-muted/30 hover:bg-muted/40">
                                                        <TableCell></TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center pl-4">
                                                                <span className="text-muted-foreground">└─</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell colSpan={2}>
                                                            <div className="pl-2">
                                                                <span className="font-medium text-sm">{option.name || option.nameVi || `Option ${idx + 1}`}</span>
                                                                {option.amount && <span className="text-xs text-muted-foreground ml-2">({option.amount} units)</span>}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            {option.bonus && option.bonus > 0 && (
                                                                <Badge variant="secondary" className="text-xs">+{option.bonus} bonus</Badge>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="font-medium text-green-600">
                                                            {formatCurrency(option.price)}
                                                        </TableCell>
                                                        <TableCell></TableCell>
                                                        <TableCell className="text-right">
                                                            <Button size="sm" variant="ghost" className="h-6 px-2 text-xs" onClick={() => onEditPricing?.(service)}>
                                                                <Edit className="h-3 w-3 mr-1" />
                                                                Edit
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                                {/* Add Option Row */}
                                                <TableRow className="bg-muted/20">
                                                    <TableCell colSpan={8}>
                                                        <Button variant="ghost" size="sm" className="w-full text-xs h-8 text-muted-foreground hover:text-foreground" onClick={() => onEditPricing?.(service)}>
                                                            <Plus className="h-3 w-3 mr-1" />
                                                            Add Pricing Option
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            </>
                                        )}
                                    </Fragment>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Footer Info */}
            <div className="text-xs text-muted-foreground">
                Showing {filteredList.length} of {rawList.length} services
            </div>
        </div>
    );
}
