"use client";

import { useAdminSkins } from '@/hooks/useAdminSkins';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { Check, CheckCircle, ExternalLink, Loader2 } from 'lucide-react';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

export default function SkinsAdminPage() {
    const { requests, loading, isProcessing, completeTrade } = useAdminSkins();

    const handleConfirm = async (id: string) => {
        if (confirm('Verify you have sent the trade offer on Steam?')) {
            await completeTrade(id);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Skin Trade Requests</h2>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Pending Trades</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center p-4">
                            <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                    ) : requests.length === 0 ? (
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
                                {requests.map((req: any) => (
                                    <TableRow key={req.id}>
                                        <TableCell>{new Date(req.createdAt).toLocaleString('vi-VN')}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span>{req.user?.fullName || 'User'}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <img
                                                    src={req.skin?.image}
                                                    alt="Skin"
                                                    className="w-8 h-8 object-contain rounded bg-slate-100"
                                                />
                                                <span className="font-medium">{req.skin?.name || 'Unknown Skin'}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium text-emerald-600">
                                            {formatCurrency(req.price)}
                                        </TableCell>
                                        <TableCell>
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <a
                                                            href={req.steamTradeLink}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-500 hover:underline flex items-center gap-1 max-w-[150px] truncate"
                                                        >
                                                            <ExternalLink className="h-3 w-3" />
                                                            Open Link
                                                        </a>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>Click to open Steam Trade URL</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                size="sm"
                                                className="bg-emerald-600 hover:bg-emerald-700"
                                                onClick={() => handleConfirm(req.id)}
                                                disabled={isProcessing}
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
        </div>
    );
}
