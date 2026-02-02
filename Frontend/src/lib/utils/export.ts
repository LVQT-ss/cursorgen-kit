import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

// ==================== EXCEL EXPORT ====================
export interface ExportColumn {
    key: string;
    header: string;
    width?: number;
    formatter?: (value: any) => any;
}

interface ExportOptions {
    filename: string;
    sheetName?: string;
    columns: ExportColumn[];
    data: any[];
    title?: string;
}

export function exportToExcel(options: ExportOptions) {
    const { filename, sheetName = 'Data', columns, data, title } = options;

    // Prepare header row
    const headers = columns.map(col => col.header);

    // Prepare data rows
    const rows = data.map(item =>
        columns.map(col => {
            const value = item[col.key];
            return col.formatter ? col.formatter(value) : value;
        })
    );

    // Combine title, headers and data
    const wsData: any[][] = [];

    if (title) {
        wsData.push([title]);
        wsData.push([]); // Empty row
    }

    wsData.push(headers);
    rows.forEach(row => wsData.push(row));

    // Create worksheet
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Set column widths
    ws['!cols'] = columns.map(col => ({ wch: col.width || 15 }));

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    // Generate Excel file
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

    // Save file
    saveAs(blob, `${filename}.xlsx`);
}

// ==================== PDF EXPORT (Simple HTML to Print) ====================
interface PDFExportOptions {
    filename: string;
    title: string;
    columns: ExportColumn[];
    data: any[];
    subtitle?: string;
}

export function exportToPDF(options: PDFExportOptions) {
    const { title, columns, data, subtitle } = options;

    // Generate HTML table
    const tableRows = data.map(item => {
        const cells = columns.map(col => {
            const value = item[col.key];
            const formatted = col.formatter ? col.formatter(value) : value;
            return `<td style="border: 1px solid #ddd; padding: 8px;">${formatted ?? ''}</td>`;
        }).join('');
        return `<tr>${cells}</tr>`;
    }).join('');

    const headerCells = columns.map(col =>
        `<th style="border: 1px solid #ddd; padding: 8px; background: #f5f5f5; text-align: left;">${col.header}</th>`
    ).join('');

    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>${title}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { color: #333; margin-bottom: 5px; }
                h2 { color: #666; font-weight: normal; margin-top: 0; }
                table { border-collapse: collapse; width: 100%; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f5f5f5; }
                tr:nth-child(even) { background-color: #fafafa; }
                .footer { margin-top: 20px; font-size: 12px; color: #999; }
            </style>
        </head>
        <body>
            <h1>${title}</h1>
            ${subtitle ? `<h2>${subtitle}</h2>` : ''}
            <table>
                <thead><tr>${headerCells}</tr></thead>
                <tbody>${tableRows}</tbody>
            </table>
            <div class="footer">
                Exported: ${new Date().toLocaleString('vi-VN')} | DailyAcc247 Admin Portal
            </div>
        </body>
        </html>
    `;

    // Open new window and print
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
        }, 250);
    }
}

// ==================== PREDEFINED EXPORTERS ====================

// Format currency for export
export const formatCurrencyExport = (value: number) => {
    if (!value) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

// Format date for export
export const formatDateExport = (date: string | Date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('vi-VN');
};

// Format datetime for export
export const formatDateTimeExport = (date: string | Date) => {
    if (!date) return '';
    return new Date(date).toLocaleString('vi-VN');
};

// Revenue report columns
export const revenueReportColumns: ExportColumn[] = [
    { key: 'date', header: 'Ngày', width: 15, formatter: formatDateExport },
    { key: 'revenue', header: 'Doanh thu', width: 20, formatter: formatCurrencyExport },
];

// Orders report columns
export const ordersReportColumns: ExportColumn[] = [
    { key: 'id', header: 'Mã đơn', width: 25 },
    { key: 'customerName', header: 'Khách hàng', width: 20 },
    { key: 'productName', header: 'Sản phẩm', width: 30 },
    { key: 'total', header: 'Tổng tiền', width: 15, formatter: formatCurrencyExport },
    { key: 'status', header: 'Trạng thái', width: 12 },
    { key: 'createdAt', header: 'Ngày tạo', width: 18, formatter: formatDateTimeExport },
];

// Products report columns
export const productsReportColumns: ExportColumn[] = [
    { key: 'id', header: 'Mã SP', width: 20 },
    { key: 'nameVi', header: 'Tên sản phẩm', width: 35 },
    { key: 'price', header: 'Giá', width: 15, formatter: formatCurrencyExport },
    { key: 'soldCount', header: 'Đã bán', width: 10 },
    { key: 'stockCount', header: 'Tồn kho', width: 10 },
    { key: 'status', header: 'Trạng thái', width: 12 },
];

// Customers report columns
export const customersReportColumns: ExportColumn[] = [
    { key: 'id', header: 'ID', width: 25 },
    { key: 'fullName', header: 'Họ tên', width: 25 },
    { key: 'email', header: 'Email', width: 30 },
    { key: 'totalSpent', header: 'Tổng chi tiêu', width: 18, formatter: formatCurrencyExport },
    { key: 'orderCount', header: 'Số đơn', width: 10 },
    { key: 'createdAt', header: 'Ngày đăng ký', width: 15, formatter: formatDateExport },
];

// Topup orders columns
export const topupOrdersColumns: ExportColumn[] = [
    { key: 'orderCode', header: 'Mã đơn', width: 15 },
    { key: 'serviceName', header: 'Dịch vụ', width: 25 },
    { key: 'accountInfo', header: 'Thông tin TK', width: 25 },
    { key: 'price', header: 'Giá', width: 15, formatter: formatCurrencyExport },
    { key: 'status', header: 'Trạng thái', width: 12 },
    { key: 'createdAt', header: 'Ngày tạo', width: 18, formatter: formatDateTimeExport },
];

// Activity logs columns
export const activityLogsColumns: ExportColumn[] = [
    { key: 'timestamp', header: 'Thời gian', width: 20, formatter: formatDateTimeExport },
    { key: 'adminEmail', header: 'Admin', width: 25 },
    { key: 'action', header: 'Hành động', width: 12 },
    { key: 'resourceType', header: 'Loại', width: 15 },
    { key: 'resourceId', header: 'ID', width: 25 },
    { key: 'ipAddress', header: 'IP', width: 15 },
];
