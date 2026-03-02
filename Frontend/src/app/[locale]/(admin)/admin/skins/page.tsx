"use client";

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminSkinsApi, CreateSkinDto } from '@/lib/api/admin/skins.api';
import { categoriesApi } from '@/lib/api/categories.api';
import { domainTypesApi } from '@/lib/api/domain-types.api';
import type { Category } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { formatCurrency } from '@/lib/utils';
import { Check, ExternalLink, Loader2, Plus, Edit, Trash2, Package, ShoppingCart, Search, Database, ChevronLeft, ChevronRight, DollarSign, Percent, RefreshCw, Settings } from 'lucide-react';
import { toast } from 'sonner';

export default function SkinsAdminPage() {
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState('inventory');
    const [search, setSearch] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingSkin, setEditingSkin] = useState<any>(null);

    // Catalog state
    const [catalogSearch, setCatalogSearch] = useState('');
    const [catalogSearchDebounced, setCatalogSearchDebounced] = useState('');
    const [catalogPage, setCatalogPage] = useState(1);
    const [catalogWeapon, setCatalogWeapon] = useState('');
    const [catalogRarity, setCatalogRarity] = useState('');
    const [catalogExterior, setCatalogExterior] = useState('');
    const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
    const [editingPriceValue, setEditingPriceValue] = useState(0);

    // Debounce catalog search
    useEffect(() => {
        const timer = setTimeout(() => {
            setCatalogSearchDebounced(catalogSearch);
            setCatalogPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [catalogSearch]);

    // Fetch skins inventory
    const { data: skins, isLoading: loadingSkins } = useQuery({
        queryKey: ['admin-skins-inventory'],
        queryFn: adminSkinsApi.getAllSkins,
    });

    // Fetch trade requests
    const { data: requests, isLoading: loadingRequests } = useQuery({
        queryKey: ['admin-skins-requests'],
        queryFn: adminSkinsApi.getTradeRequests,
    });

    // Fetch catalog (server-side paginated)
    const { data: catalogData, isLoading: loadingCatalog } = useQuery({
        queryKey: ['admin-skins-catalog', catalogSearchDebounced, catalogWeapon, catalogRarity, catalogExterior, catalogPage],
        queryFn: () => adminSkinsApi.searchCatalog({
            search: catalogSearchDebounced || undefined,
            weapon: catalogWeapon || undefined,
            rarity: catalogRarity || undefined,
            exterior: catalogExterior || undefined,
            page: catalogPage,
            limit: 20,
        }),
        enabled: activeTab === 'catalog',
    });

    // Fetch filter options
    const { data: filterOptions } = useQuery({
        queryKey: ['admin-skins-filters'],
        queryFn: adminSkinsApi.getFilterOptions,
        enabled: activeTab === 'catalog',
    });

    const catalogSkins = catalogData?.data || [];
    const catalogMeta = catalogData?.meta || { total: 0, page: 1, limit: 20, totalPages: 0 };
    const weapons: string[] = filterOptions?.weapons || [];
    const rarities: string[] = filterOptions?.rarities || [];
    const exteriors: string[] = filterOptions?.exteriors || [];

    const skinList = Array.isArray(skins) ? skins : [];
    const requestList = Array.isArray(requests) ? requests : [];

    // Filter skins
    const filteredSkins = skinList.filter((skin: any) => {
        if (!search) return true;
        return skin.name?.toLowerCase().includes(search.toLowerCase()) ||
            skin.weaponType?.toLowerCase().includes(search.toLowerCase());
    });

    // Mutations
    const toggleAvailability = useMutation({
        mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) =>
            adminSkinsApi.updateAvailability(id, isAvailable),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-skins-inventory'] });
            toast.success('Availability updated');
        },
        onError: () => toast.error('Failed to update'),
    });

    const deleteSkin = useMutation({
        mutationFn: adminSkinsApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-skins-inventory'] });
            toast.success('Skin deleted');
        },
        onError: () => toast.error('Failed to delete'),
    });

    const completeTrade = useMutation({
        mutationFn: (id: string) => adminSkinsApi.completeTrade(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-skins-requests'] });
            toast.success('Trade completed');
        },
        onError: () => toast.error('Failed to complete trade'),
    });

    const handleCompleteTrade = async (id: string) => {
        if (confirm('Confirm you have sent the trade offer on Steam?')) {
            completeTrade.mutate(id);
        }
    };

    // Set price for catalog skin
    const updateSkinPrice = useMutation({
        mutationFn: ({ id, price }: { id: string; price: number }) =>
            adminSkinsApi.update(id, { price }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-skins-catalog'] });
            queryClient.invalidateQueries({ queryKey: ['admin-skins-inventory'] });
            setEditingPriceId(null);
            toast.success('Price updated');
        },
        onError: () => toast.error('Failed to update price'),
    });

    // Toggle availability from catalog
    const toggleCatalogAvailability = useMutation({
        mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) =>
            adminSkinsApi.updateAvailability(id, isAvailable),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-skins-catalog'] });
            queryClient.invalidateQueries({ queryKey: ['admin-skins-inventory'] });
            toast.success('Availability updated');
        },
        onError: () => toast.error('Failed to update'),
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">CS2 Skins Management</h2>
                <Button onClick={() => setShowAddModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Skin
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Package className="h-8 w-8 text-blue-500" />
                            <div>
                                <div className="text-2xl font-bold">{skinList.length}</div>
                                <div className="text-xs text-muted-foreground">Total Skins</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Check className="h-8 w-8 text-green-500" />
                            <div>
                                <div className="text-2xl font-bold">{skinList.filter((s: any) => s.isAvailable).length}</div>
                                <div className="text-xs text-muted-foreground">Available</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <ShoppingCart className="h-8 w-8 text-orange-500" />
                            <div>
                                <div className="text-2xl font-bold">{requestList.filter((r: any) => r.status === 'PENDING').length}</div>
                                <div className="text-xs text-muted-foreground">Pending Trades</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <span className="text-2xl">💰</span>
                            <div>
                                <div className="text-2xl font-bold">{formatCurrency(skinList.filter((s: any) => s.isAvailable).reduce((acc: number, s: any) => acc + Number(s.price || 0), 0))}</div>
                                <div className="text-xs text-muted-foreground">Inventory Value</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                    <TabsTrigger value="inventory" className="gap-2">
                        <Package className="h-4 w-4" />
                        Inventory ({skinList.length})
                    </TabsTrigger>
                    <TabsTrigger value="catalog" className="gap-2">
                        <Database className="h-4 w-4" />
                        Catalog ({catalogMeta.total.toLocaleString()})
                    </TabsTrigger>
                    <TabsTrigger value="trades" className="gap-2">
                        <ShoppingCart className="h-4 w-4" />
                        Trade Requests ({requestList.filter((r: any) => r.status === 'PENDING').length})
                    </TabsTrigger>
                    <TabsTrigger value="pricing" className="gap-2">
                        <Percent className="h-4 w-4" />
                        Pricing
                    </TabsTrigger>
                </TabsList>

                {/* INVENTORY TAB */}
                <TabsContent value="inventory" className="space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by name or weapon type..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 max-w-sm"
                        />
                    </div>

                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Image</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Weapon</TableHead>
                                    <TableHead>Rarity</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Available</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loadingSkins ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center h-24">
                                            <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                        </TableCell>
                                    </TableRow>
                                ) : filteredSkins.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                                            {skinList.length > 0 ? 'No skins match search.' : 'No skins in inventory. Add your first skin!'}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredSkins.map((skin: any) => (
                                        <TableRow key={skin.id}>
                                            <TableCell>
                                                <img
                                                    src={skin.image}
                                                    alt={skin.name}
                                                    className="w-16 h-12 object-contain rounded bg-slate-100"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-medium">{skin.name}</div>
                                                {skin.exterior && <div className="text-xs text-muted-foreground">{skin.exterior}</div>}
                                            </TableCell>
                                            <TableCell>{skin.weaponType}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{skin.rarity}</Badge>
                                            </TableCell>
                                            <TableCell className="font-medium text-green-600">
                                                {formatCurrency(skin.price)}
                                            </TableCell>
                                            <TableCell>
                                                <Switch
                                                    checked={skin.isAvailable}
                                                    onCheckedChange={(checked) => toggleAvailability.mutate({ id: skin.id, isAvailable: checked })}
                                                />
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button size="sm" variant="ghost" onClick={() => setEditingSkin(skin)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="text-destructive"
                                                        onClick={() => {
                                                            if (confirm('Delete this skin?')) deleteSkin.mutate(skin.id);
                                                        }}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </TabsContent>

                {/* CATALOG TAB */}
                <TabsContent value="catalog" className="space-y-4">
                    <div className="flex flex-wrap gap-3">
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search all 15k skins by name, weapon..."
                                value={catalogSearch}
                                onChange={(e) => setCatalogSearch(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <Select value={catalogWeapon || 'all'} onValueChange={(v) => { setCatalogWeapon(v === 'all' ? '' : v); setCatalogPage(1); }}>
                            <SelectTrigger className="w-[160px]">
                                <SelectValue placeholder="Weapon" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Weapons</SelectItem>
                                {weapons.map(w => <SelectItem key={w} value={w}>{w}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <Select value={catalogRarity || 'all'} onValueChange={(v) => { setCatalogRarity(v === 'all' ? '' : v); setCatalogPage(1); }}>
                            <SelectTrigger className="w-[160px]">
                                <SelectValue placeholder="Rarity" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Rarities</SelectItem>
                                {rarities.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <Select value={catalogExterior || 'all'} onValueChange={(v) => { setCatalogExterior(v === 'all' ? '' : v); setCatalogPage(1); }}>
                            <SelectTrigger className="w-[160px]">
                                <SelectValue placeholder="Exterior" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Exteriors</SelectItem>
                                {exteriors.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Image</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Weapon</TableHead>
                                    <TableHead>Rarity</TableHead>
                                    <TableHead>Market Price (USD)</TableHead>
                                    <TableHead>Selling Price (VND)</TableHead>
                                    <TableHead>Available</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loadingCatalog ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center h-24">
                                            <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                        </TableCell>
                                    </TableRow>
                                ) : catalogSkins.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                                            No skins found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    catalogSkins.map((skin: any) => (
                                        <TableRow key={skin.id} className={skin.isAvailable ? 'bg-green-500/5' : ''}>
                                            <TableCell>
                                                <img
                                                    src={skin.image}
                                                    alt={skin.name}
                                                    className="w-16 h-12 object-contain rounded bg-slate-100"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-medium text-sm">{skin.name}</div>
                                                <div className="text-xs text-muted-foreground">{skin.exterior}</div>
                                            </TableCell>
                                            <TableCell className="text-sm">{skin.weapon}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline" style={{ borderColor: skin.rarityColor || undefined, color: skin.rarityColor || undefined }}>
                                                    {skin.rarity}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {skin.marketPriceUsd
                                                    ? `$${Number(skin.marketPriceUsd).toFixed(2)}`
                                                    : <span className="text-xs italic">N/A</span>}
                                            </TableCell>
                                            <TableCell>
                                                {editingPriceId === skin.id ? (
                                                    <div className="flex items-center gap-1">
                                                        <Input
                                                            type="number"
                                                            value={editingPriceValue}
                                                            onChange={(e) => setEditingPriceValue(Number(e.target.value))}
                                                            className="w-32 h-8 text-sm"
                                                            autoFocus
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') updateSkinPrice.mutate({ id: skin.id, price: editingPriceValue });
                                                                if (e.key === 'Escape') setEditingPriceId(null);
                                                            }}
                                                        />
                                                        <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => updateSkinPrice.mutate({ id: skin.id, price: editingPriceValue })}>
                                                            <Check className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        className="text-sm font-medium text-green-600 hover:underline cursor-pointer flex items-center gap-1"
                                                        onClick={() => { setEditingPriceId(skin.id); setEditingPriceValue(Number(skin.price) || 0); }}
                                                    >
                                                        <DollarSign className="h-3 w-3" />
                                                        {Number(skin.price) > 0 ? formatCurrency(Number(skin.price)) : <span className="text-orange-500 italic">Set price</span>}
                                                    </button>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Switch
                                                    checked={skin.isAvailable}
                                                    onCheckedChange={(checked) => {
                                                        if (checked && Number(skin.price) <= 0) {
                                                            toast.error('Set a price before enabling this skin');
                                                            return;
                                                        }
                                                        toggleCatalogAvailability.mutate({ id: skin.id, isAvailable: checked });
                                                    }}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination */}
                    {catalogMeta.totalPages > 1 && (
                        <div className="flex items-center justify-between">
                            <div className="text-sm text-muted-foreground">
                                Showing {((catalogMeta.page - 1) * catalogMeta.limit) + 1}–{Math.min(catalogMeta.page * catalogMeta.limit, catalogMeta.total)} of {catalogMeta.total.toLocaleString()} skins
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={catalogPage <= 1}
                                    onClick={() => setCatalogPage(p => p - 1)}
                                >
                                    <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                                </Button>
                                <div className="flex items-center px-3 text-sm">
                                    Page {catalogMeta.page} / {catalogMeta.totalPages}
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={catalogPage >= catalogMeta.totalPages}
                                    onClick={() => setCatalogPage(p => p + 1)}
                                >
                                    Next <ChevronRight className="h-4 w-4 ml-1" />
                                </Button>
                            </div>
                        </div>
                    )}
                </TabsContent>

                {/* TRADE REQUESTS TAB */}
                <TabsContent value="trades">
                    <Card>
                        <CardHeader>
                            <CardTitle>Pending Trade Requests</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loadingRequests ? (
                                <div className="flex justify-center p-4">
                                    <Loader2 className="h-6 w-6 animate-spin" />
                                </div>
                            ) : requestList.filter((r: any) => r.status === 'PENDING').length === 0 ? (
                                <div className="text-center p-4 text-muted-foreground">No pending trades</div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>User</TableHead>
                                            <TableHead>Skin</TableHead>
                                            <TableHead>Price</TableHead>
                                            <TableHead>Trade Link</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {requestList.filter((r: any) => r.status === 'PENDING').map((req: any) => (
                                            <TableRow key={req.id}>
                                                <TableCell>{new Date(req.createdAt).toLocaleString('vi-VN')}</TableCell>
                                                <TableCell>{req.user?.fullName || 'User'}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <img src={req.skin?.image} alt={req.skin?.name || 'Skin'} className="w-8 h-8 object-contain rounded" />
                                                        <span>{req.skin?.name || 'Unknown'}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-green-600 font-medium">{formatCurrency(req.price)}</TableCell>
                                                <TableCell>
                                                    <a href={req.steamTradeLink} target="_blank" rel="noopener" className="text-blue-500 hover:underline flex items-center gap-1">
                                                        <ExternalLink className="h-3 w-3" />
                                                        Open Link
                                                    </a>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        size="sm"
                                                        className="bg-green-600 hover:bg-green-700"
                                                        onClick={() => handleCompleteTrade(req.id)}
                                                        disabled={completeTrade.isPending}
                                                    >
                                                        <Check className="mr-2 h-4 w-4" />
                                                        Confirm Sent
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
                {/* PRICING TAB */}
                <TabsContent value="pricing">
                    <PricingSettings />
                </TabsContent>
            </Tabs>

            {/* Add/Edit Skin Modal */}
            <SkinFormModal
                isOpen={showAddModal || !!editingSkin}
                onClose={() => { setShowAddModal(false); setEditingSkin(null); }}
                skin={editingSkin}
            />
        </div>
    );
}

// Skin Form Modal Component
function PricingSettings() {
    const queryClient = useQueryClient();
    const [markup, setMarkup] = useState('15');
    const [usdToVnd, setUsdToVnd] = useState('25300');
    const [cnyToVnd, setCnyToVnd] = useState('3500');
    const [isLoadingSettings, setIsLoadingSettings] = useState(true);

    // Load current settings on mount
    useEffect(() => {
        (async () => {
            try {
                const data = await adminSkinsApi.getSettings();
                const settings = Array.isArray(data) ? data : (data?.data || []);
                for (const s of settings) {
                    if (s.key === 'skins.markup') setMarkup(s.value || '15');
                    if (s.key === 'skins.usdToVnd') setUsdToVnd(s.value || '25300');
                    if (s.key === 'skins.cnyToVnd') setCnyToVnd(s.value || '3500');
                }
            } catch {
                // Use defaults
            } finally {
                setIsLoadingSettings(false);
            }
        })();
    }, []);

    // Save markup
    const saveMarkup = useMutation({
        mutationFn: () => adminSkinsApi.updateSetting('skins.markup', markup),
        onSuccess: () => toast.success(`Markup updated to ${markup}%`),
        onError: () => toast.error('Failed to update markup'),
    });

    // Save USD/VND rate
    const saveRate = useMutation({
        mutationFn: () => adminSkinsApi.updateSetting('skins.usdToVnd', usdToVnd),
        onSuccess: () => toast.success(`USD/VND rate updated to ${usdToVnd}`),
        onError: () => toast.error('Failed to update rate'),
    });

    // Save CNY/VND rate (Buff163)
    const saveCnyRate = useMutation({
        mutationFn: () => adminSkinsApi.updateSetting('skins.cnyToVnd', cnyToVnd),
        onSuccess: () => toast.success(`CNY/VND rate updated to ${cnyToVnd}`),
        onError: () => toast.error('Failed to update rate'),
    });

    // Recalculate all prices
    const recalculate = useMutation({
        mutationFn: () => adminSkinsApi.recalculatePrices(),
        onSuccess: (data: any) => {
            const updated = data?.updated ?? data?.data?.updated ?? '?';
            toast.success(`Recalculated prices for ${updated} skins with ${markup}% markup`);
            queryClient.invalidateQueries({ queryKey: ['admin-skins-catalog'] });
            queryClient.invalidateQueries({ queryKey: ['admin-skins-inventory'] });
        },
        onError: () => toast.error('Failed to recalculate prices'),
    });

    // Assign estimated prices
    const assignPrices = useMutation({
        mutationFn: () => adminSkinsApi.assignEstimatedPrices(),
        onSuccess: (data: any) => {
            const updated = data?.updated ?? data?.data?.updated ?? '?';
            const msg = data?.message ?? data?.data?.message ?? `Assigned estimated prices to ${updated} skins`;
            toast.success(msg);
            queryClient.invalidateQueries({ queryKey: ['admin-skins-catalog'] });
            queryClient.invalidateQueries({ queryKey: ['admin-skins-inventory'] });
        },
        onError: () => toast.error('Failed to assign estimated prices'),
    });

    if (isLoadingSettings) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">Loading settings...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Markup Setting */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Percent className="h-5 w-5 text-orange-500" />
                        Markup Percentage
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Set the percentage markup applied to market prices. For example, 15% markup means a skin worth 1,000,000₫ market price will sell for 1,150,000₫.
                    </p>
                    <div className="flex items-center gap-3">
                        <div className="relative flex-1 max-w-[200px]">
                            <Input
                                type="number"
                                min="0"
                                max="100"
                                step="0.5"
                                value={markup}
                                onChange={(e) => setMarkup(e.target.value)}
                                className="pr-8"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">%</span>
                        </div>
                        <Button
                            onClick={() => saveMarkup.mutate()}
                            disabled={saveMarkup.isPending}
                            variant="outline"
                        >
                            {saveMarkup.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                            Save
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Current: <strong>{markup}%</strong> markup → Selling Price = Market Price × {(1 + Number(markup) / 100).toFixed(2)}
                    </p>
                </CardContent>
            </Card>

            {/* USD/VND Rate */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-green-500" />
                        USD → VND Exchange Rate
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Used when converting USD market prices to VND. Default: 25,300.
                    </p>
                    <div className="flex items-center gap-3">
                        <div className="relative flex-1 max-w-[200px]">
                            <Input
                                type="number"
                                min="20000"
                                max="30000"
                                step="100"
                                value={usdToVnd}
                                onChange={(e) => setUsdToVnd(e.target.value)}
                            />
                        </div>
                        <Button
                            onClick={() => saveRate.mutate()}
                            disabled={saveRate.isPending}
                            variant="outline"
                        >
                            {saveRate.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                            Save
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Current: 1 USD = <strong>{Number(usdToVnd).toLocaleString()}₫</strong>
                    </p>
                </CardContent>
            </Card>

            {/* CNY/VND Rate (Buff163) */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <span className="text-lg">¥</span>
                        CNY → VND (Buff163)
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Tỷ giá Nhân dân tệ sang VND, dùng khi lấy giá từ Buff163. Default: 3,500.
                    </p>
                    <div className="flex items-center gap-3">
                        <div className="relative flex-1 max-w-[200px]">
                            <Input
                                type="number"
                                min="3000"
                                max="4500"
                                step="50"
                                value={cnyToVnd}
                                onChange={(e) => setCnyToVnd(e.target.value)}
                            />
                        </div>
                        <Button
                            onClick={() => saveCnyRate.mutate()}
                            disabled={saveCnyRate.isPending}
                            variant="outline"
                        >
                            {saveCnyRate.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                            Save
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Current: 1 CNY = <strong>{Number(cnyToVnd).toLocaleString()}₫</strong>
                    </p>
                </CardContent>
            </Card>

            {/* Recalculate Prices */}
            <Card className="border-orange-500/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <RefreshCw className="h-5 w-5 text-orange-500" />
                        Recalculate All Prices
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Apply the current markup percentage to all skins that have NOT been manually price-overridden.
                        This will update selling prices and set skins as available.
                    </p>
                    <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 text-sm text-yellow-600 dark:text-yellow-300">
                        ⚠️ This will update prices for all non-overridden skins in the database. Manually set prices will be preserved.
                    </div>
                    <Button
                        onClick={() => {
                            if (confirm(`Are you sure you want to recalculate all prices with ${markup}% markup?`)) {
                                recalculate.mutate();
                            }
                        }}
                        disabled={recalculate.isPending}
                        className="bg-orange-500 hover:bg-orange-600 text-white"
                    >
                        {recalculate.isPending ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                Recalculating...
                            </>
                        ) : (
                            <>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Recalculate All Prices ({markup}% markup)
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            {/* Assign Estimated Prices */}
            <Card className="border-blue-500/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-blue-500" />
                        Assign Estimated Prices
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Assign estimated market prices to all skins that currently have no price, based on rarity, exterior, and StatTrak status.
                        This is a fallback when Skinport API is geo-blocked.
                    </p>
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 text-sm text-blue-600 dark:text-blue-300">
                        💡 This only affects skins with no market price (marketPriceVnd = 0 or null). Existing prices will NOT be overwritten.
                        After assigning, selling prices will be auto-recalculated using the current markup.
                    </div>
                    <Button
                        onClick={() => {
                            if (confirm('Assign estimated prices to all skins without market price? This may take a moment.')) {
                                assignPrices.mutate();
                            }
                        }}
                        disabled={assignPrices.isPending}
                        className="bg-blue-500 hover:bg-blue-600 text-white"
                    >
                        {assignPrices.isPending ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                Assigning prices...
                            </>
                        ) : (
                            <>
                                <DollarSign className="h-4 w-4 mr-2" />
                                Assign Estimated Prices
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}

function SkinFormModal({ isOpen, onClose, skin }: { isOpen: boolean; onClose: () => void; skin?: any }) {
    const queryClient = useQueryClient();
    const [categories, setCategories] = useState<Category[]>([]);
    const [formData, setFormData] = useState<CreateSkinDto>({
        name: skin?.name || '',
        slug: skin?.slug || '',
        image: skin?.image || '',
        weaponType: skin?.weaponType || '',
        rarity: skin?.rarity || 'Mil-Spec',
        exterior: skin?.exterior || '',
        price: skin?.price || 0,
        steamUrl: skin?.steamUrl || '',
        isAvailable: skin?.isAvailable ?? true,
        categoryId: skin?.categoryId || '',
    });

    // Fetch categories for SKIN domain type
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const domainRes = await domainTypesApi.getByCode('SKIN');
                const domainData = (domainRes as any).data || domainRes;
                if (domainData?.id) {
                    const catRes = await categoriesApi.getAll({ domainTypeId: domainData.id });
                    const data = (catRes as any).data || catRes;
                    setCategories(Array.isArray(data) ? data : (data?.data || []));
                }
            } catch (error) {
                console.error('Failed to fetch categories', error);
            }
        };
        fetchCategories();
    }, []);

    // Reset form when skin changes
    useEffect(() => {
        if (skin) {
            setFormData({
                name: skin.name || '',
                slug: skin.slug || '',
                image: skin.image || '',
                weaponType: skin.weaponType || '',
                rarity: skin.rarity || 'Mil-Spec',
                exterior: skin.exterior || '',
                price: skin.price || 0,
                steamUrl: skin.steamUrl || '',
                isAvailable: skin.isAvailable ?? true,
                categoryId: skin.categoryId || '',
            });
        }
    }, [skin]);

    const createMutation = useMutation({
        mutationFn: () => adminSkinsApi.create(formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-skins-inventory'] });
            toast.success('Skin created');
            onClose();
        },
        onError: () => toast.error('Failed to create skin'),
    });

    const updateMutation = useMutation({
        mutationFn: () => adminSkinsApi.update(skin.id, formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-skins-inventory'] });
            toast.success('Skin updated');
            onClose();
        },
        onError: () => toast.error('Failed to update skin'),
    });

    const handleSubmit = () => {
        if (!formData.name || !formData.price) {
            toast.error('Name and price are required');
            return;
        }
        if (skin) {
            updateMutation.mutate();
        } else {
            createMutation.mutate();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>{skin ? 'Edit Skin' : 'Add New Skin'}</DialogTitle>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Name *</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="AK-47 | Redline"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Slug</Label>
                            <Input
                                value={formData.slug}
                                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                placeholder="ak47-redline"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Image URL</Label>
                        <Input
                            value={formData.image}
                            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                            placeholder="https://..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Weapon Type</Label>
                            <Input
                                value={formData.weaponType}
                                onChange={(e) => setFormData({ ...formData, weaponType: e.target.value })}
                                placeholder="Rifle, Knife, Gloves..."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Rarity</Label>
                            <Input
                                value={formData.rarity}
                                onChange={(e) => setFormData({ ...formData, rarity: e.target.value })}
                                placeholder="Covert, Classified..."
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Exterior</Label>
                            <Input
                                value={formData.exterior}
                                onChange={(e) => setFormData({ ...formData, exterior: e.target.value })}
                                placeholder="Factory New, Minimal Wear..."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Price (VND) *</Label>
                            <Input
                                type="number"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Steam Market URL</Label>
                        <Input
                            value={formData.steamUrl}
                            onChange={(e) => setFormData({ ...formData, steamUrl: e.target.value })}
                            placeholder="https://steamcommunity.com/..."
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                            Category
                            <span className="text-orange-500 text-xs">(recommended)</span>
                        </Label>
                        <Select
                            value={formData.categoryId || 'none'}
                            onValueChange={(val) => setFormData({ ...formData, categoryId: val === 'none' ? '' : val })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">— None —</SelectItem>
                                {categories.map((c) => (
                                    <SelectItem key={c.id} value={c.id}>
                                        {c.nameVi}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <p className="text-[10px] text-muted-foreground">Phân loại skin theo danh mục</p>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={createMutation.isPending || updateMutation.isPending}
                    >
                        {(createMutation.isPending || updateMutation.isPending) && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        {skin ? 'Save Changes' : 'Create Skin'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
