'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Edit, Trash2, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { domainTypesApi, type DomainType } from '@/lib/api/domain-types.api';
import { toast } from 'sonner';

export default function AdminDomainTypesPage() {
    const [domainTypes, setDomainTypes] = useState<DomainType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<DomainType | null>(null);
    const [formData, setFormData] = useState({
        code: '',
        slugVi: '',
        slugEn: '',
        nameVi: '',
        nameEn: '',
        description: '',
        icon: '',
        sortOrder: 0,
        isActive: true,
    });
    const [isSaving, setIsSaving] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);
            const res = await domainTypesApi.getAll(true);
            const data = (res as any).data || res;
            const items = Array.isArray(data) ? data : (data?.data || []);
            setDomainTypes(items);
        } catch (error) {
            console.error('Failed to fetch domain types', error);
            toast.error('Failed to load domain types');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleCreate = () => {
        setSelectedItem(null);
        setFormData({
            code: '',
            slugVi: '',
            slugEn: '',
            nameVi: '',
            nameEn: '',
            description: '',
            icon: '📁',
            sortOrder: domainTypes.length + 1,
            isActive: true,
        });
        setIsModalOpen(true);
    };

    const handleEdit = (item: DomainType) => {
        setSelectedItem(item);
        setFormData({
            code: item.code,
            slugVi: item.slugVi,
            slugEn: item.slugEn,
            nameVi: item.nameVi,
            nameEn: item.nameEn,
            description: item.description || '',
            icon: item.icon || '',
            sortOrder: item.sortOrder,
            isActive: item.isActive,
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this domain type?')) return;

        try {
            await domainTypesApi.delete(id);
            toast.success('Domain type deleted');
            fetchData();
        } catch (error: any) {
            console.error('Failed to delete', error);
            toast.error(error?.response?.data?.message || 'Failed to delete');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            if (selectedItem) {
                await domainTypesApi.update(selectedItem.id, formData);
                toast.success('Domain type updated');
            } else {
                await domainTypesApi.create(formData);
                toast.success('Domain type created');
            }
            setIsModalOpen(false);
            fetchData();
        } catch (error: any) {
            console.error('Failed to save', error);
            toast.error(error?.response?.data?.message || 'Failed to save');
        } finally {
            setIsSaving(false);
        }
    };

    const filteredItems = domainTypes.filter(d =>
        d.nameVi.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.code.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <Layers className="h-8 w-8" />
                        Domain Types
                    </h1>
                    <p className="text-muted-foreground">
                        Manage product domain types (Accounts, Services, Skins...)
                    </p>
                </div>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Domain Type
                </Button>
            </div>

            <div className="flex items-center space-x-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search domain types..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8"
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="text-center py-10">Loading domain types...</div>
            ) : (
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-12">Icon</TableHead>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Name (VN)</TableHead>
                                    <TableHead>Name (EN)</TableHead>
                                    <TableHead className="text-center">Categories</TableHead>
                                    <TableHead className="text-center">Order</TableHead>
                                    <TableHead className="text-center">Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredItems.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="text-2xl">{item.icon || '📁'}</TableCell>
                                        <TableCell className="font-mono font-medium">{item.code}</TableCell>
                                        <TableCell>{item.nameVi}</TableCell>
                                        <TableCell>{item.nameEn}</TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant="secondary">
                                                {item._count?.categories || 0}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-center">{item.sortOrder}</TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant={item.isActive ? 'default' : 'outline'}>
                                                {item.isActive ? 'Active' : 'Inactive'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {filteredItems.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                            No domain types found
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}

            {/* Create/Edit Modal */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {selectedItem ? 'Edit Domain Type' : 'Create Domain Type'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Icon (Emoji)</Label>
                                <Input
                                    value={formData.icon}
                                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                    placeholder="🎮"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Code *</Label>
                                <Input
                                    value={formData.code}
                                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                    placeholder="ACCOUNT"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Name (VN) *</Label>
                                <Input
                                    value={formData.nameVi}
                                    onChange={(e) => setFormData({ ...formData, nameVi: e.target.value })}
                                    placeholder="Tài Khoản"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Name (EN) *</Label>
                                <Input
                                    value={formData.nameEn}
                                    onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                                    placeholder="Accounts"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Slug (VN) *</Label>
                                <Input
                                    value={formData.slugVi}
                                    onChange={(e) => setFormData({ ...formData, slugVi: e.target.value })}
                                    placeholder="tai-khoan"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Slug (EN) *</Label>
                                <Input
                                    value={formData.slugEn}
                                    onChange={(e) => setFormData({ ...formData, slugEn: e.target.value })}
                                    placeholder="accounts"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Input
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Optional description"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Sort Order</Label>
                                <Input
                                    type="number"
                                    value={formData.sortOrder}
                                    onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                                />
                            </div>
                            <div className="flex items-center space-x-2 pt-6">
                                <Switch
                                    checked={formData.isActive}
                                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                                />
                                <Label>Active</Label>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving ? 'Saving...' : (selectedItem ? 'Update' : 'Create')}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
