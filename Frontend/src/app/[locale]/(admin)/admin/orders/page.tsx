'use client';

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
import { MoreHorizontal } from 'lucide-react';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const DropdownMenu = dynamic(() => import('@/components/ui/dropdown-menu').then(mod => mod.DropdownMenu), { ssr: false });
const DropdownMenuContent = dynamic(() => import('@/components/ui/dropdown-menu').then(mod => mod.DropdownMenuContent), { ssr: false });
const DropdownMenuItem = dynamic(() => import('@/components/ui/dropdown-menu').then(mod => mod.DropdownMenuItem), { ssr: false });
const DropdownMenuLabel = dynamic(() => import('@/components/ui/dropdown-menu').then(mod => mod.DropdownMenuLabel), { ssr: false });
const DropdownMenuTrigger = dynamic(() => import('@/components/ui/dropdown-menu').then(mod => mod.DropdownMenuTrigger), { ssr: false });

// Mock Data
const activeOrders = [
    { id: '1', customer: 'John Doe', amount: 500000, status: 'COMPLETED', date: '2024-01-20' },
    { id: '2', customer: 'Jane Smith', amount: 120000, status: 'PENDING', date: '2024-01-21' },
    { id: '3', customer: 'Bob Johnson', amount: 850000, status: 'COMPLETED', date: '2024-01-22' },
    { id: '4', customer: 'Alice Brown', amount: 50000, status: 'CANCELLED', date: '2024-01-23' },
];

import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/lib/api/orders.api';
import { format } from 'date-fns';

export default function AdminOrdersPage() {
    const { data, isLoading } = useQuery({
        queryKey: ['admin-orders'],
        queryFn: () => ordersApi.getAdminOrders(),
    });

    if (isLoading) return <div>Loading orders...</div>;

    const orders = Array.isArray(data) ? data :
        Array.isArray(data?.data) ? data.data :
            (Array.isArray(data?.data?.data) ? data.data.data : []);

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Order Management</h3>
                <p className="text-sm text-muted-foreground">
                    View and manage customer orders.
                </p>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Order #</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.map((order) => (
                            <TableRow key={order.id}>
                                <TableCell className="font-medium">{order.orderNumber}</TableCell>
                                <TableCell>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)}</TableCell>
                                <TableCell>
                                    <Badge variant={order.status === 'PENDING' ? 'secondary' : order.status === 'CANCELLED' ? 'destructive' : 'default'}>
                                        {order.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>{format(new Date(order.createdAt), 'dd/MM/yyyy HH:mm')}</TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem>View details</DropdownMenuItem>
                                            <DropdownMenuItem>Mark as Completed</DropdownMenuItem>
                                            <DropdownMenuItem className="text-destructive">Cancel Order</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                        {orders.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-4">No real orders found.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
