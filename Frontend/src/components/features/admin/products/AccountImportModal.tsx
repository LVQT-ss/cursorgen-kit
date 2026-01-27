'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { parseCSV } from '@/lib/utils/csv';
import { productsApi } from '@/lib/api/products.api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface AccountImportModalProps {
    productId: string | null;
    isOpen: boolean;
    onClose: () => void;
}

export function AccountImportModal({ productId, isOpen, onClose }: AccountImportModalProps) {
    const [file, setFile] = useState<File | null>(null);
    const [items, setItems] = useState<any[]>([]);
    const queryClient = useQueryClient();

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (!selectedFile) return;

        setFile(selectedFile);
        const text = await selectedFile.text();
        const parsed = parseCSV(text);

        if (parsed.length === 0) {
            toast.error('File seems empty or invalid format');
            return;
        }
        setItems(parsed);
    };

    const { mutate, isPending } = useMutation({
        mutationFn: (data: { accounts: any[] }) => {
            if (!productId) throw new Error('No product selected');
            return productsApi.importAccounts(productId, data);
        },
        onSuccess: () => {
            toast.success(`Successfully imported ${items.length} accounts`);
            queryClient.invalidateQueries({ queryKey: ['admin-products'] });
            onClose();
            setFile(null);
            setItems([]);
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || 'Failed to import accounts');
        }
    });

    const handleImport = () => {
        mutate({ accounts: items });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Import Accounts</DialogTitle>
                    <DialogDescription>
                        Upload a CSV file with headers: <code>username,password,extraInfo</code>
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="csv">CSV File</Label>
                        <Input id="csv" type="file" accept=".csv" onChange={handleFileChange} />
                    </div>

                    <div className="max-h-[300px] overflow-auto border rounded-md">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Username</TableHead>
                                    <TableHead>Password</TableHead>
                                    <TableHead>Extra Info</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {items.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center text-muted-foreground">
                                            No data loaded
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    items.map((item, i) => (
                                        <TableRow key={i}>
                                            <TableCell>{item.username || '-'}</TableCell>
                                            <TableCell className="font-mono text-xs">***</TableCell>
                                            <TableCell>{item.extraInfo || '-'}</TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="text-sm text-muted-foreground">
                        Total Valid Items: {items.length}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleImport} disabled={!productId || items.length === 0 || isPending}>
                        {isPending ? 'Importing...' : 'Start Import'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
