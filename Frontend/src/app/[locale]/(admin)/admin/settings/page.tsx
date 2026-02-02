'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
    Settings, Shield, Key, AlertTriangle, Save,
    RefreshCw, Eye, EyeOff, Copy, Check
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
    const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [showApiKeys, setShowApiKeys] = useState(false);
    const [copied, setCopied] = useState<string | null>(null);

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

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Cài đặt hệ thống</h2>
                <p className="text-muted-foreground">Quản lý cấu hình và bảo mật</p>
            </div>

            <Tabs defaultValue="general" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="general">Tổng quan</TabsTrigger>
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
