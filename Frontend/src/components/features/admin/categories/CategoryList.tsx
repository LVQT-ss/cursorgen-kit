'use client';

import { useState } from 'react';
import { ChevronRight, ChevronDown, Edit, Trash2, FolderTree } from 'lucide-react';
import Image from 'next/image';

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
    categories: Category[]; // Tree-structured (root categories with children)
    onEdit: (category: Category) => void;
    onDelete: (id: string) => void;
}

function CategoryRow({
    category,
    depth = 0,
    onEdit,
    onDelete,
}: {
    category: Category;
    depth?: number;
    onEdit: (category: Category) => void;
    onDelete: (id: string) => void;
}) {
    const [isExpanded, setIsExpanded] = useState(true);
    const hasChildren = category.children && category.children.length > 0;
    const childrenCount = category.children?.length ?? 0;
    const totalItems = (category._count?.products ?? 0) + (category._count?.services ?? 0) + (category._count?.skins ?? 0);

    return (
        <>
            <TableRow className={depth > 0 ? 'bg-muted/30' : 'bg-background'}>
                {/* Name with indent + expand toggle */}
                <TableCell>
                    <div className="flex items-center gap-2" style={{ paddingLeft: `${depth * 24}px` }}>
                        {hasChildren ? (
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 shrink-0"
                                onClick={() => setIsExpanded(!isExpanded)}
                            >
                                {isExpanded ? (
                                    <ChevronDown className="h-4 w-4" />
                                ) : (
                                    <ChevronRight className="h-4 w-4" />
                                )}
                            </Button>
                        ) : (
                            <span className="w-6 shrink-0" />
                        )}

                        {category.image ? (
                            <div className="relative h-8 w-8 overflow-hidden rounded-md border shrink-0">
                                <Image
                                    src={category.image}
                                    alt={category.nameVi}
                                    fill
                                    className="object-cover"
                                />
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
                    </div>
                </TableCell>

                {/* Domain Type */}
                <TableCell>
                    {category.domainType ? (
                        <Badge variant="outline" className="text-xs">
                            {category.domainType.nameVi}
                        </Badge>
                    ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                    )}
                </TableCell>

                {/* Slug */}
                <TableCell>
                    <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-muted-foreground font-mono">{category.slugVi}</span>
                    </div>
                </TableCell>

                {/* Children count */}
                <TableCell className="text-center">
                    {hasChildren ? (
                        <Badge variant="secondary" className="text-xs">
                            {childrenCount} sub
                        </Badge>
                    ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                    )}
                </TableCell>

                {/* Items count */}
                <TableCell className="text-center">
                    {totalItems > 0 ? (
                        <Badge variant="default" className="text-xs">
                            {totalItems}
                        </Badge>
                    ) : (
                        <span className="text-xs text-muted-foreground">0</span>
                    )}
                </TableCell>

                {/* Actions */}
                <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(category)}>
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-600"
                            onClick={() => onDelete(category.id)}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                </TableCell>
            </TableRow>

            {/* Children rows */}
            {hasChildren && isExpanded && category.children!.map((child) => (
                <CategoryRow
                    key={child.id}
                    category={child}
                    depth={depth + 1}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </>
    );
}

export function CategoryList({ categories, onEdit, onDelete }: CategoryListProps) {
    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="min-w-[300px]">Category</TableHead>
                        <TableHead>Domain Type</TableHead>
                        <TableHead>Slug</TableHead>
                        <TableHead className="text-center">Children</TableHead>
                        <TableHead className="text-center">Items</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {categories.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center">
                                No categories found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        categories.map((category) => (
                            <CategoryRow
                                key={category.id}
                                category={category}
                                depth={0}
                                onEdit={onEdit}
                                onDelete={onDelete}
                            />
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
