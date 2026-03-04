'use client';

import { useState, useCallback } from 'react';
import { ChevronRight, ChevronDown, Edit, Trash2, FolderTree, GripVertical } from 'lucide-react';
import Image from 'next/image';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Category } from '@/types';

interface CategoryListProps {
    categories: Category[];
    onEdit: (category: Category) => void;
    onDelete: (id: string) => void;
    onReorder?: (parentId: string | null, childIds: string[]) => void;
}

// ── Sortable child row ──
function SortableChildRow({
    category,
    depth,
    onEdit,
    onDelete,
}: {
    category: Category;
    depth: number;
    onEdit: (c: Category) => void;
    onDelete: (id: string) => void;
}) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: category.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
    };

    const totalItems = (category._count?.products ?? 0) + (category._count?.services ?? 0) + (category._count?.skins ?? 0);

    return (
        <tr ref={setNodeRef} style={style} className="border-b bg-muted/30 hover:bg-muted/50">
            <td className="p-2 w-[50px]">
                <button
                    {...attributes}
                    {...listeners}
                    className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-muted transition-colors"
                    title="Kéo để sắp xếp"
                >
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                </button>
            </td>
            <td className="p-2">
                <div className="flex items-center gap-2" style={{ paddingLeft: `${depth * 24}px` }}>
                    <span className="w-6 shrink-0" />
                    {category.image ? (
                        <div className="relative h-8 w-8 overflow-hidden rounded-md border shrink-0">
                            <Image src={category.image} alt={category.nameVi} fill className="object-cover" />
                        </div>
                    ) : (
                        <div className="h-8 w-8 rounded-md bg-muted shrink-0 flex items-center justify-center">
                            <FolderTree className="h-4 w-4 text-muted-foreground" />
                        </div>
                    )}
                    <div className="min-w-0">
                        <div className="font-medium truncate text-sm">{category.nameVi}</div>
                        <div className="text-xs text-muted-foreground truncate">{category.nameEn}</div>
                    </div>
                </div>
            </td>
            <td className="p-2 text-center">
                <Badge variant="outline" className="text-xs font-mono">{category.sortOrder ?? 0}</Badge>
            </td>
            <td className="p-2">
                {category.domainType ? (
                    <Badge variant="outline" className="text-xs">{category.domainType.nameVi}</Badge>
                ) : <span className="text-xs text-muted-foreground">—</span>}
            </td>
            <td className="p-2">
                <span className="text-xs text-muted-foreground font-mono">{category.slugVi}</span>
            </td>
            <td className="p-2 text-center">
                {totalItems > 0 ? (
                    <Badge variant="default" className="text-xs">{totalItems}</Badge>
                ) : <span className="text-xs text-muted-foreground">0</span>}
            </td>
            <td className="p-2 text-right">
                <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(category)}>
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => onDelete(category.id)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </td>
        </tr>
    );
}

// ── Parent row (static, not draggable) ──
function ParentRow({
    category,
    onEdit,
    onDelete,
}: {
    category: Category;
    onEdit: (c: Category) => void;
    onDelete: (id: string) => void;
}) {
    const hasChildren = category.children && category.children.length > 0;
    const childrenCount = category.children?.length ?? 0;
    const totalItems = (category._count?.products ?? 0) + (category._count?.services ?? 0) + (category._count?.skins ?? 0);

    return (
        <TableRow className="bg-background font-semibold">
            <TableCell className="w-[50px]" />
            <TableCell>
                <div className="flex items-center gap-2">
                    <span className="w-6 shrink-0" />
                    {category.image ? (
                        <div className="relative h-8 w-8 overflow-hidden rounded-md border shrink-0">
                            <Image src={category.image} alt={category.nameVi} fill className="object-cover" />
                        </div>
                    ) : (
                        <div className="h-8 w-8 rounded-md bg-muted shrink-0 flex items-center justify-center">
                            <FolderTree className="h-4 w-4 text-muted-foreground" />
                        </div>
                    )}
                    <div className="min-w-0">
                        <div className="font-medium truncate">{category.nameVi}</div>
                        <div className="text-xs text-muted-foreground truncate">{category.nameEn}</div>
                    </div>
                    {hasChildren && (
                        <Badge variant="secondary" className="text-xs ml-2">{childrenCount} sub</Badge>
                    )}
                </div>
            </TableCell>
            <TableCell className="text-center">
                <Badge variant="outline" className="text-xs font-mono">{category.sortOrder ?? 0}</Badge>
            </TableCell>
            <TableCell>
                {category.domainType ? (
                    <Badge variant="outline" className="text-xs">{category.domainType.nameVi}</Badge>
                ) : <span className="text-xs text-muted-foreground">—</span>}
            </TableCell>
            <TableCell>
                <span className="text-xs text-muted-foreground font-mono">{category.slugVi}</span>
            </TableCell>
            <TableCell className="text-center">
                {totalItems > 0 ? (
                    <Badge variant="default" className="text-xs">{totalItems}</Badge>
                ) : <span className="text-xs text-muted-foreground">0</span>}
            </TableCell>
            <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(category)}>
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => onDelete(category.id)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </TableCell>
        </TableRow>
    );
}

export function CategoryList({ categories, onEdit, onDelete, onReorder }: CategoryListProps) {
    const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
        // Expand all parents by default
        const ids = new Set<string>();
        categories.forEach(c => { if (c.children && c.children.length > 0) ids.add(c.id); });
        return ids;
    });

    const toggleExpand = useCallback((id: string) => {
        setExpandedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id); else next.add(id);
            return next;
        });
    }, []);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    // Find which parent a dragged child belongs to
    const findParentOfChild = useCallback((childId: string): Category | null => {
        for (const cat of categories) {
            if (cat.children?.some(c => c.id === childId)) return cat;
        }
        return null;
    }, [categories]);

    const handleDragEnd = useCallback((event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const parent = findParentOfChild(active.id as string);
        if (!parent || !parent.children) return;

        const oldIndex = parent.children.findIndex(c => c.id === active.id);
        const newIndex = parent.children.findIndex(c => c.id === over.id);
        if (oldIndex === -1 || newIndex === -1) return;

        const newOrder = arrayMove(parent.children, oldIndex, newIndex);
        onReorder?.(parent.id, newOrder.map(c => c.id));
    }, [findParentOfChild, onReorder]);

    // Collect all sortable child ids for the single DndContext
    const allChildIds = categories.flatMap(c =>
        expandedIds.has(c.id) && c.children ? c.children.map(ch => ch.id) : []
    );

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={allChildIds} strategy={verticalListSortingStrategy}>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]"></TableHead>
                                <TableHead className="min-w-[300px]">Category</TableHead>
                                <TableHead className="text-center w-[60px]">#</TableHead>
                                <TableHead>Domain Type</TableHead>
                                <TableHead>Slug</TableHead>
                                <TableHead className="text-center">Items</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {categories.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-24 text-center">
                                        No categories found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                categories.map((category) => {
                                    const hasChildren = category.children && category.children.length > 0;
                                    const isExpanded = expandedIds.has(category.id);

                                    return (
                                        <React.Fragment key={category.id}>
                                            {/* Parent row - click to expand/collapse */}
                                            <TableRow
                                                className="bg-background font-semibold cursor-pointer hover:bg-muted/20"
                                                onClick={() => hasChildren && toggleExpand(category.id)}
                                            >
                                                <TableCell className="w-[50px]" />
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {hasChildren ? (
                                                            <span className="w-6 shrink-0 flex items-center justify-center">
                                                                {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                                            </span>
                                                        ) : <span className="w-6 shrink-0" />}

                                                        {category.image ? (
                                                            <div className="relative h-8 w-8 overflow-hidden rounded-md border shrink-0">
                                                                <Image src={category.image} alt={category.nameVi} fill className="object-cover" />
                                                            </div>
                                                        ) : (
                                                            <div className="h-8 w-8 rounded-md bg-muted shrink-0 flex items-center justify-center">
                                                                <FolderTree className="h-4 w-4 text-muted-foreground" />
                                                            </div>
                                                        )}
                                                        <div className="min-w-0">
                                                            <div className="font-medium truncate">{category.nameVi}</div>
                                                            <div className="text-xs text-muted-foreground truncate">{category.nameEn}</div>
                                                        </div>
                                                        {hasChildren && (
                                                            <Badge variant="secondary" className="text-xs ml-2">{category.children!.length} sub</Badge>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant="outline" className="text-xs font-mono">{category.sortOrder ?? 0}</Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {category.domainType ? (
                                                        <Badge variant="outline" className="text-xs">{category.domainType.nameVi}</Badge>
                                                    ) : <span className="text-xs text-muted-foreground">—</span>}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-xs text-muted-foreground font-mono">{category.slugVi}</span>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    {(category._count?.products ?? 0) + (category._count?.services ?? 0) + (category._count?.skins ?? 0) > 0 ? (
                                                        <Badge variant="default" className="text-xs">
                                                            {(category._count?.products ?? 0) + (category._count?.services ?? 0) + (category._count?.skins ?? 0)}
                                                        </Badge>
                                                    ) : <span className="text-xs text-muted-foreground">0</span>}
                                                </TableCell>
                                                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                                    <div className="flex justify-end gap-1">
                                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(category)}>
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => onDelete(category.id)}>
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>

                                            {/* Sortable children */}
                                            {hasChildren && isExpanded && category.children!.map((child) => (
                                                <SortableChildRow
                                                    key={child.id}
                                                    category={child}
                                                    depth={1}
                                                    onEdit={onEdit}
                                                    onDelete={onDelete}
                                                />
                                            ))}
                                        </React.Fragment>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>
            </SortableContext>
        </DndContext>
    );
}

// Need React import for Fragment
import React from 'react';
