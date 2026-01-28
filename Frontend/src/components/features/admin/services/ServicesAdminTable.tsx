
'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { topupApi } from '@/lib/api/topup.api'; // Use public API for list? Or create admin list if needed? Public is fine for now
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
import { Edit, Trash2, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export function ServicesAdminTable({ onEdit }: { onEdit: (service: any) => void }) {
    const queryClient = useQueryClient();

    // Use Admin API to get all services including inactive ones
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

    const list = Array.isArray(services) ? services : [];

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Image</TableHead>
                        <TableHead>Service</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center h-24">Loading services...</TableCell>
                        </TableRow>
                    ) : list.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">No services found.</TableCell>
                        </TableRow>
                    ) : (
                        list.map((service: any) => (
                            <TableRow key={service.id}>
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
                                <TableCell>{service.categoryId || '-'}</TableCell>
                                <TableCell>
                                    <Badge variant="outline">{service.inputType}</Badge>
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
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
