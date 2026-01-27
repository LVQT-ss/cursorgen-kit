'use client';

import { Edit, Trash2 } from 'lucide-react';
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
    categories: Category[];
    onEdit: (category: Category) => void;
    onDelete: (id: string) => void;
}

export function CategoryList({ categories, onEdit, onDelete }: CategoryListProps) {
    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Image</TableHead>
                        <TableHead>Name (VI)</TableHead>
                        <TableHead>Name (EN)</TableHead>
                        <TableHead>Slug</TableHead>
                        <TableHead>Parent</TableHead>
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
                            <TableRow key={category.id}>
                                <TableCell>
                                    {category.image ? (
                                        <div className="relative h-10 w-10 overflow-hidden rounded-md border">
                                            <Image
                                                src={category.image}
                                                alt={category.nameVi}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                    ) : (
                                        <div className="h-10 w-10 rounded-md bg-muted" />
                                    )}
                                </TableCell>
                                <TableCell className="font-medium">{category.nameVi}</TableCell>
                                <TableCell>{category.nameEn}</TableCell>
                                <TableCell>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-xs text-muted-foreground">{category.slugVi}</span>
                                        <span className="text-xs text-muted-foreground">{category.slugEn}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    {category.parentId ? (
                                        <Badge variant="secondary">
                                            {categories.find(c => c.id === category.parentId)?.nameVi || 'Unknown'}
                                        </Badge>
                                    ) : (
                                        <Badge variant="outline">Root</Badge>
                                    )}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Button variant="ghost" size="icon" onClick={() => onEdit(category)}>
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-red-500 hover:text-red-600"
                                            onClick={() => onDelete(category.id)}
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
    );
}
