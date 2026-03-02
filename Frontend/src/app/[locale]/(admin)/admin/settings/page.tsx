'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
    Settings, Shield, Key, AlertTriangle, Save,
    RefreshCw, Eye, EyeOff, Copy, Check, DollarSign,
    DatabaseBackup, Loader2, CheckCircle
} from 'lucide-react';

import { toast } from 'sonner';
import { apiClient } from '@/lib/api/client';

export default function AdminSettingsPage() {
    const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [showApiKeys, setShowApiKeys] = useState(false);
    const [copied, setCopied] = useState<string | null>(null);

    // Currency settings
    const [depositRate, setDepositRate] = useState<string>('10000');
    const [savingCurrency, setSavingCurrency] = useState(false);

    // Seed settings state
    const [seeding, setSeeding] = useState(false);
    const [seedResult, setSeedResult] = useState<string | null>(null);
    const [confirmSeed, setConfirmSeed] = useState(false);

    // Load currency setting from API
    useEffect(() => {
        apiClient.get('/settings/public').then((res: any) => {
            const data = res.data || res;
            if (data['currency.depositRate']) {
                setDepositRate(String(data['currency.depositRate']));
            }
        }).catch(() => { });
    }, []);

    const handleSaveCurrency = async () => {
        setSavingCurrency(true);
        try {
            await apiClient.patch(`/settings/${encodeURIComponent('currency.depositRate')}`, {
                value: depositRate,
            });
            toast.success('Đã lưu tỷ giá thành công!');
        } catch (error: any) {
            toast.error('Lỗi khi lưu: ' + (error?.message || 'Unknown error'));
        } finally {
            setSavingCurrency(false);
        }
    };

    // Mock API keys (in real app, fetch from server)
    const apiKeys = [
        { name: 'PayOS API Key', key: 'pos_live_*************', status: 'active' },
        { name: 'PayPal Client ID', key: 'AXq**************', status: 'active' },
        { name: 'Telegram Bot Token', key: 'bot123:*************', status: 'active' },
        { name: 'AI Service Key', key: 'sk-*************', status: 'inactive' },
    ];

    const handleCopy = (key: string, name: string) => {
        navigator.clipboard.writeText(key);
        setCopied(name);
        toast.success('Đã sao chép!');
        setTimeout(() => setCopied(null), 2000);
    };

    const handleMaintenanceToggle = (enabled: boolean) => {
        setMaintenanceMode(enabled);
        if (enabled) {
            toast.warning('Chế độ bảo trì đã BẬT - Website sẽ không thể truy cập');
        } else {
            toast.success('Chế độ bảo trì đã TẮT - Website hoạt động bình thường');
        }
    };

    const handleSeedDefaults = async () => {
        if (!confirmSeed) {
            setConfirmSeed(true);
            return;
        }
        setSeeding(true);
        setSeedResult(null);
        try {
            const res = await apiClient.post('/settings/seed');
            const data = (res as any)?.data || res;
            setSeedResult(data?.message || 'Seed thành công!');
            toast.success('Đã tạo cấu hình mặc định thành công!');
            // Reload currency setting
            const pubRes = await apiClient.get('/settings/public');
            const pubData = (pubRes as any)?.data || pubRes;
            if (pubData['currency.depositRate']) {
                setDepositRate(String(pubData['currency.depositRate']));
            }
        } catch (error: any) {
            toast.error('Lỗi seed: ' + (error?.response?.data?.message || error?.message || 'Unknown'));
        } finally {
            setSeeding(false);
            setConfirmSeed(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Cài đặt hệ thống</h2>
                <p className="text-muted-foreground">Quản lý cấu hình và bảo mật</p>
            </div>

            <Tabs defaultValue="general" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="general">Tổng quan</TabsTrigger>
                    <TabsTrigger value="currency">Tiền tệ</TabsTrigger>
                    <TabsTrigger value="security">Bảo mật</TabsTrigger>
                    <TabsTrigger value="api">API Keys</TabsTrigger>
                    <TabsTrigger value="maintenance">Bảo trì</TabsTrigger>
                </TabsList>

                {/* General Settings */}
                <TabsContent value="general">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Settings className="h-5 w-5" />
                                Cài đặt chung
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="siteName">Tên website</Label>
                                    <Input id="siteName" defaultValue="DailyAcc247" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="siteEmail">Email liên hệ</Label>
                                    <Input id="siteEmail" defaultValue="admin@dailyacc247.com" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="currency">Đơn vị tiền tệ</Label>
                                    <Input id="currency" defaultValue="VND" disabled />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="timezone">Múi giờ</Label>
                                    <Input id="timezone" defaultValue="Asia/Ho_Chi_Minh" disabled />
                                </div>
                            </div>
                            <Button>
                                <Save className="mr-2 h-4 w-4" />
                                Lưu thay đổi
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Seed Default Settings */}
                    <Card className="border-dashed">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <DatabaseBackup className="h-5 w-5" />
                                Khởi tạo cấu hình mặc định
                            </CardTitle>
                            <CardDescription>
                                Tạo tất cả cài đặt mặc định cho hệ thống (tỷ giá, skin pricing, email, bảo mật...). An toàn khi chạy nhiều lần — chỉ tạo mới các setting chưa có, <strong>không ghi đè</strong> giá trị đã tùy chỉnh.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {seedResult && (
                                <div className="flex items-center gap-3 p-3 rounded-lg border border-green-200 bg-green-50 dark:bg-green-950/30">
                                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                                    <p className="text-sm text-green-700 dark:text-green-300">
                                        {seedResult}
                                    </p>
                                </div>
                            )}

                            {confirmSeed && !seeding && (
                                <div className="flex items-center gap-3 p-3 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/30">
                                    <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                                    <p className="text-sm text-amber-700 dark:text-amber-300">
                                        Bấm lần nữa để xác nhận. Thao tác này sẽ tạo các setting mặc định chưa tồn tại.
                                    </p>
                                </div>
                            )}

                            <div className="flex items-center gap-3">
                                <Button
                                    onClick={handleSeedDefaults}
                                    disabled={seeding}
                                    variant={confirmSeed ? 'default' : 'outline'}
                                >
                                    {seeding ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Đang tạo...
                                        </>
                                    ) : confirmSeed ? (
                                        <>
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                            Xác nhận Seed
                                        </>
                                    ) : (
                                        <>
                                            <DatabaseBackup className="mr-2 h-4 w-4" />
                                            Seed Default Settings
                                        </>
                                    )}
                                </Button>
                                {confirmSeed && (
                                    <Button variant="ghost" size="sm" onClick={() => setConfirmSeed(false)}>
                                        Hủy
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Currency Settings */}
                <TabsContent value="currency">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <DollarSign className="h-5 w-5" />
                                Cài đặt tỷ giá (Currency)
                            </CardTitle>
                            <CardDescription>
                                Tỷ giá quy đổi khi khách quốc tế nạp tiền qua PayPal. Tỷ giá thấp hơn thị trường = giá USD cao hơn (bù phí PayPal).
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="depositRate">Tỷ giá nạp PayPal (1 USD = ? VNĐ)</Label>
                                    <Input
                                        id="depositRate"
                                        type="number"
                                        value={depositRate}
                                        onChange={(e) => setDepositRate(e.target.value)}
                                        min="1000"
                                        max="50000"
                                        step="500"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Tỷ giá thị trường: ~25.000 VNĐ/USD. Đặt thấp hơn để bù phí PayPal.
                                    </p>
                                </div>
                                <div className="space-y-3 p-4 rounded-lg bg-muted/50 border">
                                    <p className="font-medium text-sm">Xem trước hiển thị:</p>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Sản phẩm 250.000₫</span>
                                            <span className="font-bold text-primary">
                                                ${(250000 / Number(depositRate || 1)).toFixed(2)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Sản phẩm 500.000₫</span>
                                            <span className="font-bold text-primary">
                                                ${(500000 / Number(depositRate || 1)).toFixed(2)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Sản phẩm 1.000.000₫</span>
                                            <span className="font-bold text-primary">
                                                ${(1000000 / Number(depositRate || 1)).toFixed(2)}
                                            </span>
                                        </div>
                                        <hr className="border-border" />
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Khách nạp $10</span>
                                            <span className="font-bold text-green-600">
                                                {new Intl.NumberFormat('vi-VN').format(10 * Number(depositRate || 0))}₫
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Khách nạp $25</span>
                                            <span className="font-bold text-green-600">
                                                {new Intl.NumberFormat('vi-VN').format(25 * Number(depositRate || 0))}₫
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <Button onClick={handleSaveCurrency} disabled={savingCurrency}>
                                <Save className="mr-2 h-4 w-4" />
                                {savingCurrency ? 'Đang lưu...' : 'Lưu tỷ giá'}
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Security Settings */}
                <TabsContent value="security">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5" />
                                Cài đặt bảo mật
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">Two-Factor Authentication</p>
                                    <p className="text-sm text-muted-foreground">Yêu cầu mã xác thực khi đăng nhập admin</p>
                                </div>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">Session Timeout</p>
                                    <p className="text-sm text-muted-foreground">Tự động đăng xuất sau 30 phút không hoạt động</p>
                                </div>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">IP Whitelist</p>
                                    <p className="text-sm text-muted-foreground">Chỉ cho phép truy cập admin từ IP được phép</p>
                                </div>
                                <Switch />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* API Keys */}
                <TabsContent value="api">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Key className="h-5 w-5" />
                                API Keys
                            </CardTitle>
                            <CardDescription>
                                Quản lý API keys cho các dịch vụ tích hợp
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-end">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowApiKeys(!showApiKeys)}
                                >
                                    {showApiKeys ? (
                                        <>
                                            <EyeOff className="mr-2 h-4 w-4" />
                                            Ẩn keys
                                        </>
                                    ) : (
                                        <>
                                            <Eye className="mr-2 h-4 w-4" />
                                            Hiện keys
                                        </>
                                    )}
                                </Button>
                            </div>
                            <div className="space-y-3">
                                {apiKeys.map((api) => (
                                    <div key={api.name} className="flex items-center justify-between p-4 rounded-lg border">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium">{api.name}</p>
                                                <Badge variant={api.status === 'active' ? 'default' : 'secondary'}>
                                                    {api.status}
                                                </Badge>
                                            </div>
                                            <p className="text-sm font-mono text-muted-foreground mt-1">
                                                {showApiKeys ? api.key : '••••••••••••••••'}
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleCopy(api.key, api.name)}
                                            >
                                                {copied === api.name ? (
                                                    <Check className="h-4 w-4 text-green-500" />
                                                ) : (
                                                    <Copy className="h-4 w-4" />
                                                )}
                                            </Button>
                                            <Button variant="ghost" size="sm">
                                                <RefreshCw className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Maintenance Mode */}
                <TabsContent value="maintenance">
                    <Card className={maintenanceMode ? 'border-amber-500' : ''}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <AlertTriangle className={`h-5 w-5 ${maintenanceMode ? 'text-amber-500' : ''}`} />
                                Chế độ bảo trì
                            </CardTitle>
                            <CardDescription>
                                Khi bật, website sẽ hiển thị trang bảo trì cho tất cả người dùng
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between p-4 rounded-lg bg-muted">
                                <div>
                                    <p className="font-medium">Trạng thái hiện tại</p>
                                    <p className={`text-sm ${maintenanceMode ? 'text-amber-600 font-medium' : 'text-muted-foreground'}`}>
                                        {maintenanceMode ? 'BẬT - Website đang ở chế độ bảo trì' : 'TẮT - Website hoạt động bình thường'}
                                    </p>
                                </div>
                                <Switch
                                    checked={maintenanceMode}
                                    onCheckedChange={handleMaintenanceToggle}
                                />
                            </div>

                            {maintenanceMode && (
                                <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                                    <p className="text-sm text-amber-800 dark:text-amber-200">
                                        ⚠️ Chế độ bảo trì đang BẬT. Chỉ Admin có thể truy cập website.
                                    </p>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label>IP được phép truy cập (khi bảo trì)</Label>
                                <Input
                                    placeholder="VD: 192.168.1.1, 10.0.0.1"
                                    defaultValue=""
                                />
                                <p className="text-xs text-muted-foreground">
                                    Các IP này vẫn có thể truy cập website trong chế độ bảo trì
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label>Thông báo bảo trì</Label>
                                <Input
                                    defaultValue="Website đang được bảo trì. Vui lòng quay lại sau."
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
