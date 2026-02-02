'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Download, FileSpreadsheet, FileText, Loader2 } from 'lucide-react';
import { exportToExcel, exportToPDF, type ExportColumn } from '@/lib/utils/export';
import { toast } from 'sonner';

interface ExportButtonProps {
    data: any[];
    columns: ExportColumn[];
    filename: string;
    title: string;
    subtitle?: string;
    sheetName?: string;
    disabled?: boolean;
    size?: 'default' | 'sm' | 'lg' | 'icon';
    variant?: 'default' | 'outline' | 'ghost' | 'secondary';
}

export function ExportButton({
    data,
    columns,
    filename,
    title,
    subtitle,
    sheetName,
    disabled = false,
    size = 'sm',
    variant = 'outline',
}: ExportButtonProps) {
    const [isExporting, setIsExporting] = useState(false);

    const handleExportExcel = async () => {
        if (data.length === 0) {
            toast.error('Không có dữ liệu để xuất');
            return;
        }

        setIsExporting(true);
        try {
            exportToExcel({
                filename,
                sheetName: sheetName || title,
                columns,
                data,
                title,
            });
            toast.success(`Đã xuất ${data.length} bản ghi ra Excel`);
        } catch (error) {
            console.error('Export Excel failed:', error);
            toast.error('Xuất Excel thất bại');
        } finally {
            setIsExporting(false);
        }
    };

    const handleExportPDF = async () => {
        if (data.length === 0) {
            toast.error('Không có dữ liệu để xuất');
            return;
        }

        setIsExporting(true);
        try {
            exportToPDF({
                filename,
                title,
                subtitle,
                columns,
                data,
            });
            toast.success('Đang mở bản in PDF...');
        } catch (error) {
            console.error('Export PDF failed:', error);
            toast.error('Xuất PDF thất bại');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant={variant} size={size} disabled={disabled || isExporting}>
                    {isExporting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Download className="h-4 w-4" />
                    )}
                    <span className="ml-2 hidden sm:inline">Xuất</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleExportExcel}>
                    <FileSpreadsheet className="mr-2 h-4 w-4 text-green-600" />
                    Xuất Excel (.xlsx)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportPDF}>
                    <FileText className="mr-2 h-4 w-4 text-red-600" />
                    Xuất PDF (In)
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
