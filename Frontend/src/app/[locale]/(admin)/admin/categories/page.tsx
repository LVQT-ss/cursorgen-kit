'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CategoryList } from '@/components/features/admin/categories/CategoryList';
import { CategoryFormModal } from '@/components/features/admin/categories/CategoryFormModal';
import { categoriesApi } from '@/lib/api/categories.api';
import { domainTypesApi, type DomainType } from '@/lib/api/domain-types.api';
import type { Category } from '@/types';
import { toast } from 'sonner';

export default function AdminCategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [domainTypes, setDomainTypes] = useState<DomainType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeDomainId, setActiveDomainId] = useState<string>('all');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

    const fetchDomainTypes = useCallback(async () => {
        try {
            const res = await domainTypesApi.getAll();
            const data = (res as any).data || res;
            setDomainTypes(Array.isArray(data) ? data : (data?.data || []));
        } catch (error) {
            console.error('Failed to fetch domain types', error);
        }
    }, []);

    const fetchCategories = useCallback(async () => {
        try {
            setIsLoading(true);
            const params: Record<string, string> = { includeInactive: 'true' };
            if (activeDomainId !== 'all') params.domainTypeId = activeDomainId;
            const res = await categoriesApi.getTree(params);
            const data = (res as any).data || res;
            const items = Array.isArray(data) ? data : (data?.data || []);
            setCategories(items);
        } catch (error) {
            console.error('Failed to fetch categories', error);
            toast.error('Failed to load categories');
        } finally {
            setIsLoading(false);
        }
    }, [activeDomainId]);

    useEffect(() => {
        fetchDomainTypes();
    }, [fetchDomainTypes]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const handleCreate = () => {
        setSelectedCategory(null);
        setIsModalOpen(true);
    };

    const handleEdit = (category: Category) => {
        setSelectedCategory(category);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this category?')) return;

        try {
            await categoriesApi.delete(id);
            toast.success('Category deleted');
            fetchCategories();
        } catch (error) {
            console.error('Failed to delete category', error);
            toast.error('Failed to delete category');
        }
    };

    const handleReorder = async (parentId: string | null, childIds: string[]) => {
        try {
            const items = childIds.map((id, index) => ({ id, sortOrder: index + 1 }));
            await categoriesApi.reorder(items);
            toast.success('Đã cập nhật thứ tự');
            fetchCategories();
        } catch (error) {
            console.error('Failed to reorder', error);
            toast.error('Failed to reorder categories');
        }
    };

    // Filter tree categories by search query
    const filterTree = (cats: Category[], query: string): Category[] => {
        if (!query) return cats;
        const lq = query.toLowerCase();
        return cats.reduce<Category[]>((acc, cat) => {
            const selfMatch = cat.nameVi.toLowerCase().includes(lq) || cat.nameEn.toLowerCase().includes(lq);
            const filteredChildren = cat.children ? filterTree(cat.children, query) : [];
            if (selfMatch || filteredChildren.length > 0) {
                acc.push({ ...cat, children: selfMatch ? cat.children : filteredChildren });
            }
            return acc;
        }, []);
    };
    const filteredCategories = filterTree(categories, searchQuery);

    // Flatten tree for the form modal's parent selector
    const flattenTree = (cats: Category[]): Category[] => {
        return cats.reduce<Category[]>((acc, cat) => {
            acc.push(cat);
            if (cat.children) acc.push(...flattenTree(cat.children));
            return acc;
        }, []);
    };
    const allCategoriesFlat = flattenTree(categories);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
                    <p className="text-muted-foreground">Manage product categories and hierarchy. Use ↑↓ arrows to reorder.</p>
                </div>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Category
                </Button>
            </div>

            {/* Domain Type Tabs */}
            <Tabs value={activeDomainId} onValueChange={setActiveDomainId} className="w-full">
                <TabsList>
                    <TabsTrigger value="all">📋 All</TabsTrigger>
                    {domainTypes.map((d) => (
                        <TabsTrigger key={d.id} value={d.id}>
                            {d.icon} {d.nameVi}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>

            <div className="flex items-center space-x-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search categories..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8"
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="text-center py-10">Loading categories...</div>
            ) : (
                <CategoryList
                    categories={filteredCategories}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onReorder={handleReorder}
                />
            )}

            <CategoryFormModal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchCategories}
                category={selectedCategory}
                categories={allCategoriesFlat}
            />
        </div>
    );
}
