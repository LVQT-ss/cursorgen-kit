"use client";

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminImportApi } from '@/lib/api/admin/import.api';
import { adminTranslationApi } from '@/lib/api/admin/translation.api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    Loader2,
    Download,
    Gamepad2,
    Joystick,
    RefreshCw,
    BarChart3,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    Zap,
    Database,
    Layers,
    Package,
    ShoppingCart,
    Languages,
    BookOpen,
} from 'lucide-react';
import { toast } from 'sonner';

export default function ImportAdminPage() {
    const queryClient = useQueryClient();
    const [importLog, setImportLog] = useState<string[]>([]);

    // Fetch stats
    const { data: stats, isLoading: loadingStats } = useQuery({
        queryKey: ['admin-import-stats'],
        queryFn: adminImportApi.getStats,
    });

    const addLog = (message: string) => {
        setImportLog(prev => [`[${new Date().toLocaleTimeString('vi-VN')}] ${message}`, ...prev]);
    };

    // === MUTATIONS ===

    const importPopularSteam = useMutation({
        mutationFn: adminImportApi.importPopularSteamGames,
        onMutate: () => addLog('🎮 Bắt đầu import game Steam phổ biến...'),
        onSuccess: (data: any) => {
            addLog(`✅ Import Steam hoàn tất: ${data.imported} imported, ${data.skipped} skipped, ${data.failed} failed`);
            toast.success(`Imported ${data.imported} Steam games`);
            queryClient.invalidateQueries({ queryKey: ['admin-import-stats'] });
        },
        onError: (error: any) => {
            addLog(`❌ Import Steam thất bại: ${error.message}`);
            toast.error('Import Steam games failed');
        },
    });

    const importGacha = useMutation({
        mutationFn: adminImportApi.importGachaGames,
        onMutate: () => addLog('🎰 Bắt đầu import game Gacha + gói nạp...'),
        onSuccess: (data: any) => {
            addLog(`✅ Import Gacha hoàn tất: ${data.imported} imported, ${data.skipped} skipped, ${data.failed} failed`);
            toast.success(`Imported ${data.imported} gacha games`);
            queryClient.invalidateQueries({ queryKey: ['admin-import-stats'] });
        },
        onError: (error: any) => {
            addLog(`❌ Import Gacha thất bại: ${error.message}`);
            toast.error('Import gacha games failed');
        },
    });

    const importAll = useMutation({
        mutationFn: adminImportApi.importAll,
        onMutate: () => addLog('⚡ Bắt đầu import tất cả (Steam + Gacha)...'),
        onSuccess: (data: any) => {
            addLog(`✅ Import ALL hoàn tất!`);
            addLog(`   Steam: ${data.steam?.imported || 0} imported, ${data.steam?.skipped || 0} skipped`);
            addLog(`   Gacha: ${data.gacha?.imported || 0} imported, ${data.gacha?.skipped || 0} skipped`);
            toast.success('Full import completed!');
            queryClient.invalidateQueries({ queryKey: ['admin-import-stats'] });
        },
        onError: (error: any) => {
            addLog(`❌ Import ALL thất bại: ${error.message}`);
            toast.error('Full import failed');
        },
    });

    const syncSteam = useMutation({
        mutationFn: adminImportApi.syncSteamPrices,
        onMutate: () => addLog('🔄 Bắt đầu đồng bộ giá từ Steam API...'),
        onSuccess: (data: any) => {
            addLog(`✅ Sync hoàn tất: ${data.updated} updated, ${data.skipped} skipped, ${data.failed} failed`);
            toast.success(`Synced ${data.updated} games from Steam`);
            queryClient.invalidateQueries({ queryKey: ['admin-import-stats'] });
        },
        onError: (error: any) => {
            addLog(`❌ Sync thất bại: ${error.message}`);
            toast.error('Steam sync failed');
        },
    });

    const generatePlans = useMutation({
        mutationFn: adminImportApi.generateDefaultPlans,
        onMutate: () => addLog('📦 Bắt đầu tạo plans (Standard/Deluxe) cho game Steam...'),
        onSuccess: (data: any) => {
            addLog(`✅ Tạo plans hoàn tất: ${data.message}`);
            toast.success(`Created plans for ${data.processed} products`);
            queryClient.invalidateQueries({ queryKey: ['admin-import-stats'] });
        },
        onError: (error: any) => {
            addLog(`❌ Tạo plans thất bại: ${error.message}`);
            toast.error('Generate plans failed');
        },
    });

    const refreshGameInfo = useMutation({
        mutationFn: adminImportApi.refreshGameInfo,
        onMutate: () => addLog('🔄 Bắt đầu refresh toàn bộ Game Info từ Steam (bao gồm system requirements)...'),
        onSuccess: (data: any) => {
            addLog(`✅ Refresh hoàn tất: ${data.updated} updated, ${data.skipped} skipped, ${data.failed} failed`);
            toast.success(`Refreshed game info for ${data.updated} products`);
            queryClient.invalidateQueries({ queryKey: ['admin-import-stats'] });
        },
        onError: (error: any) => {
            addLog(`❌ Refresh Game Info thất bại: ${error.message}`);
            toast.error('Refresh game info failed');
        },
    });

    const translateProducts = useMutation({
        mutationFn: () => adminTranslationApi.translateProducts('en-to-vi', true),
        onMutate: () => addLog('🌐 Bắt đầu dịch mô tả Products EN→VI...'),
        onSuccess: (data: any) => {
            addLog(`✅ Dịch hoàn tất: ${data.translated} translated, ${data.skipped} skipped, ${data.failed} failed`);
            toast.success(`Translated ${data.translated} product descriptions`);
        },
        onError: (error: any) => {
            addLog(`❌ Dịch Products thất bại: ${error.message}`);
            toast.error('Translation failed');
        },
    });

    const translateBlogPosts = useMutation({
        mutationFn: () => adminTranslationApi.translateBlogPosts('en-to-vi'),
        onMutate: () => addLog('🌐 Bắt đầu dịch Blog Posts EN→VI...'),
        onSuccess: (data: any) => {
            addLog(`✅ Dịch Blog hoàn tất: ${data.translated} translated, ${data.skipped} skipped, ${data.failed} failed`);
            toast.success(`Translated ${data.translated} blog posts`);
        },
        onError: (error: any) => {
            addLog(`❌ Dịch Blog thất bại: ${error.message}`);
            toast.error('Blog translation failed');
        },
    });

    const importRerollAccounts = useMutation({
        mutationFn: adminImportApi.importRerollAccounts,
        onMutate: () => addLog('🎮 Bắt đầu import tài khoản reroll...'),
        onSuccess: (data: any) => {
            addLog(`✅ Import reroll hoàn tất: ${data.imported} imported, ${data.skipped} skipped, ${data.failed} failed`);
            toast.success(`Imported ${data.imported} reroll accounts`);
            queryClient.invalidateQueries({ queryKey: ['admin-import-stats'] });
        },
        onError: (error: any) => {
            addLog(`❌ Import reroll thất bại: ${error.message}`);
            toast.error('Reroll import failed');
        },
    });

    const isAnyRunning = importPopularSteam.isPending || importGacha.isPending || importAll.isPending || syncSteam.isPending || generatePlans.isPending || refreshGameInfo.isPending || translateProducts.isPending || translateBlogPosts.isPending || importRerollAccounts.isPending;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                        <Download className="h-8 w-8 text-primary" />
                        Import Games & Services
                    </h2>
                    <p className="text-muted-foreground mt-1">
                        Import game Steam (tài khoản game) và game Gacha (dịch vụ nạp) vào hệ thống
                    </p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Package className="h-8 w-8 text-blue-500" />
                            <div>
                                <div className="text-2xl font-bold">{loadingStats ? '...' : stats?.totalProducts || 0}</div>
                                <div className="text-xs text-muted-foreground">Tổng Products</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Gamepad2 className="h-8 w-8 text-green-500" />
                            <div>
                                <div className="text-2xl font-bold">{loadingStats ? '...' : stats?.gameAccountProducts || 0}</div>
                                <div className="text-xs text-muted-foreground">Game Accounts</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <ShoppingCart className="h-8 w-8 text-orange-500" />
                            <div>
                                <div className="text-2xl font-bold">{loadingStats ? '...' : stats?.totalTopupServices || 0}</div>
                                <div className="text-xs text-muted-foreground">Topup Services</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Layers className="h-8 w-8 text-purple-500" />
                            <div>
                                <div className="text-2xl font-bold">{loadingStats ? '...' : stats?.totalCategories || 0}</div>
                                <div className="text-xs text-muted-foreground">Categories</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Database className="h-8 w-8 text-sky-500" />
                            <div>
                                <div className="text-2xl font-bold">{loadingStats ? '...' : stats?.domainTypes?.length || 0}</div>
                                <div className="text-xs text-muted-foreground">Domain Types</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Domain Types Detail */}
            {stats?.domainTypes && stats.domainTypes.length > 0 && (
                <div className="flex flex-wrap gap-3">
                    {stats.domainTypes.map((dt: any) => (
                        <Badge key={dt.code} variant="outline" className="text-sm px-3 py-1.5">
                            <Layers className="h-3 w-3 mr-1.5" />
                            {dt.code}: {dt.name} ({dt.categoriesCount} categories)
                        </Badge>
                    ))}
                </div>
            )}

            <Separator />

            {/* Import Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Import All */}
                <Card className="border-primary/30 bg-primary/5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Zap className="h-5 w-5 text-primary" />
                            Import Tất Cả
                        </CardTitle>
                        <CardDescription>
                            Import cả game Steam (tài khoản) và game Gacha (dịch vụ nạp) cùng lúc.
                            Khuyến nghị dùng lần đầu tiên.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button
                            onClick={() => {
                                if (confirm('Import tất cả game Steam + Gacha? Quá trình có thể mất vài phút.')) {
                                    importAll.mutate();
                                }
                            }}
                            disabled={isAnyRunning}
                            className="w-full bg-primary hover:bg-primary/90"
                            size="lg"
                        >
                            {importAll.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Đang import...
                                </>
                            ) : (
                                <>
                                    <Zap className="h-4 w-4 mr-2" />
                                    Import Tất Cả (Steam + Gacha)
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {/* Sync Steam Prices */}
                <Card className="border-orange-500/30 bg-orange-500/5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <RefreshCw className="h-5 w-5 text-orange-500" />
                            Đồng bộ giá Steam
                        </CardTitle>
                        <CardDescription>
                            Fetch dữ liệu mới nhất từ Steam Store API: giá, ảnh, mô tả cho tất cả game đã import.
                            Giống như sync Skinport.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button
                            onClick={() => {
                                if (confirm('Đồng bộ giá từ Steam API? Quá trình có thể mất vài phút.')) {
                                    syncSteam.mutate();
                                }
                            }}
                            disabled={isAnyRunning}
                            variant="outline"
                            className="w-full border-orange-500/50 text-orange-600 hover:bg-orange-500/10"
                            size="lg"
                        >
                            {syncSteam.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Đang đồng bộ...
                                </>
                            ) : (
                                <>
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Sync giá từ Steam API
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {/* Refresh Game Info (System Requirements, etc.) */}
                <Card className="border-cyan-500/30 bg-cyan-500/5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Database className="h-5 w-5 text-cyan-500" />
                            Refresh Game Info
                        </CardTitle>
                        <CardDescription>
                            Cập nhật lại toàn bộ thông tin game từ Steam API: mô tả, thể loại, cấu hình yêu cầu
                            (PC/Mac/Linux), recommendations, ngôn ngữ hỗ trợ. Dùng khi cần cập nhật data mới nhất.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button
                            onClick={() => {
                                if (confirm('Refresh toàn bộ Game Info từ Steam API? Quá trình mất ~5 phút do rate limit.')) {
                                    refreshGameInfo.mutate();
                                }
                            }}
                            disabled={isAnyRunning}
                            variant="outline"
                            className="w-full border-cyan-500/50 text-cyan-600 hover:bg-cyan-500/10"
                            size="lg"
                        >
                            {refreshGameInfo.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Đang refresh... (có thể mất vài phút)
                                </>
                            ) : (
                                <>
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Refresh Game Info (System Requirements + SEO)
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {/* Import Reroll Accounts (từ REROLL_ACCOUNTS trong import.data.ts) */}
                <Card className="border-pink-500/30 bg-pink-500/5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ShoppingCart className="h-5 w-5 text-pink-500" />
                            Import Reroll Accounts
                        </CardTitle>
                        <CardDescription>
                            Import ~20 tài khoản reroll game từ danh sách cố định (chỉ tạo parent product, plans sẽ thêm sau).
                            Bao gồm: Blue Archive, NIKKE, Pokemon TCG Pocket, JoJo, Solo Leveling...
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button
                            onClick={() => {
                                if (confirm('Import ~20 tài khoản reroll? (parent products only, no plans)')) {
                                    importRerollAccounts.mutate();
                                }
                            }}
                            disabled={isAnyRunning}
                            variant="outline"
                            className="w-full border-pink-500/50 text-pink-600 hover:bg-pink-500/10"
                            size="lg"
                        >
                            {importRerollAccounts.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Đang import reroll...
                                </>
                            ) : (
                                <>
                                    <ShoppingCart className="h-4 w-4 mr-2" />
                                    Import Reroll Accounts
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {/* Import Steam Only */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Gamepad2 className="h-5 w-5 text-blue-500" />
                            Import Game Steam
                        </CardTitle>
                        <CardDescription>
                            Import ~75 game AAA phổ biến từ Steam. Mỗi game trở thành Product
                            với domain type = ACCOUNT. Tự động lấy ảnh, mô tả, giá từ Steam API.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="text-xs text-muted-foreground bg-muted/50 rounded-lg p-3">
                            <strong>Bao gồm:</strong> CS2, PUBG, Elden Ring, Cyberpunk 2077, GTA V, Baldur&apos;s Gate 3,
                            God of War, Spider-Man, Monster Hunter, Forza Horizon 5, Age of Empires IV...
                        </div>
                        <Button
                            onClick={() => importPopularSteam.mutate()}
                            disabled={isAnyRunning}
                            variant="outline"
                            className="w-full"
                        >
                            {importPopularSteam.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Đang import Steam...
                                </>
                            ) : (
                                <>
                                    <Gamepad2 className="h-4 w-4 mr-2" />
                                    Import Game Steam (~218 games)
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {/* Import Gacha Only */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Joystick className="h-5 w-5 text-purple-500" />
                            Import Game Gacha
                        </CardTitle>
                        <CardDescription>
                            Import ~20 game gacha phổ biến + đầy đủ gói nạp (VND). Mỗi game trở thành
                            GameTopupService với domain type = SERVICE.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="text-xs text-muted-foreground bg-muted/50 rounded-lg p-3">
                            <strong>Bao gồm:</strong> Genshin Impact, Honkai Star Rail, Zenless Zone Zero,
                            League of Legends, Valorant, MLBB, Free Fire, PUBG Mobile, Roblox, Arknights...
                        </div>
                        <Button
                            onClick={() => importGacha.mutate()}
                            disabled={isAnyRunning}
                            variant="outline"
                            className="w-full"
                        >
                            {importGacha.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Đang import Gacha...
                                </>
                            ) : (
                                <>
                                    <Joystick className="h-4 w-4 mr-2" />
                                    Import Game Gacha (~20 games)
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {/* Generate Default Plans */}
                <Card className="border-emerald-500/30 bg-emerald-500/5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Layers className="h-5 w-5 text-emerald-500" />
                            Tạo Plans (Standard/Deluxe)
                        </CardTitle>
                        <CardDescription>
                            Tạo phiên bản Standard và Deluxe (+20,000đ) cho tất cả game Steam chưa có plans.
                            Game đã có plans sẽ được bỏ qua.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button
                            onClick={() => {
                                if (confirm('Tạo plans Standard/Deluxe cho tất cả game Steam chưa có plans?')) {
                                    generatePlans.mutate();
                                }
                            }}
                            disabled={isAnyRunning}
                            variant="outline"
                            className="w-full border-emerald-500/50 text-emerald-600 hover:bg-emerald-500/10"
                            size="lg"
                        >
                            {generatePlans.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Đang tạo plans...
                                </>
                            ) : (
                                <>
                                    <Layers className="h-4 w-4 mr-2" />
                                    Tạo Plans cho Game Steam
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <Separator />

            {/* Translation Section */}
            <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Languages className="h-5 w-5 text-violet-500" />
                    Dịch tự động (Google Translate)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Translate Products */}
                    <Card className="border-violet-500/30 bg-violet-500/5">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Languages className="h-5 w-5 text-violet-500" />
                                Dịch Products EN→VI
                            </CardTitle>
                            <CardDescription>
                                Dịch tự động mô tả sản phẩm từ tiếng Anh sang tiếng Việt.
                                Chỉ dịch các sản phẩm chưa có mô tả tiếng Việt. Tăng SEO cho trang /vi/.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button
                                onClick={() => {
                                    if (confirm('Dịch tự động mô tả tất cả Products sang tiếng Việt? Quá trình có thể mất vài phút.')) {
                                        translateProducts.mutate();
                                    }
                                }}
                                disabled={isAnyRunning}
                                variant="outline"
                                className="w-full border-violet-500/50 text-violet-600 hover:bg-violet-500/10"
                                size="lg"
                            >
                                {translateProducts.isPending ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        Đang dịch... (có thể mất vài phút)
                                    </>
                                ) : (
                                    <>
                                        <Languages className="h-4 w-4 mr-2" />
                                        Dịch tất cả Products EN → VI
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Translate Blog Posts */}
                    <Card className="border-violet-500/30 bg-violet-500/5">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="h-5 w-5 text-violet-500" />
                                Dịch Blog Posts EN→VI
                            </CardTitle>
                            <CardDescription>
                                Dịch tự động tiêu đề, nội dung, và mô tả blog từ tiếng Anh sang tiếng Việt.
                                Chỉ dịch các bài viết chưa có nội dung tiếng Việt.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button
                                onClick={() => {
                                    if (confirm('Dịch tự động tất cả Blog Posts sang tiếng Việt?')) {
                                        translateBlogPosts.mutate();
                                    }
                                }}
                                disabled={isAnyRunning}
                                variant="outline"
                                className="w-full border-violet-500/50 text-violet-600 hover:bg-violet-500/10"
                                size="lg"
                            >
                                {translateBlogPosts.isPending ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        Đang dịch blog...
                                    </>
                                ) : (
                                    <>
                                        <BookOpen className="h-4 w-4 mr-2" />
                                        Dịch tất cả Blog EN → VI
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Import Log */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        Import Log
                    </CardTitle>
                    {importLog.length > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setImportLog([])}
                        >
                            Clear
                        </Button>
                    )}
                </CardHeader>
                <CardContent>
                    {importLog.length === 0 ? (
                        <div className="text-center text-muted-foreground py-8">
                            Chưa có log nào. Nhấn nút import để bắt đầu.
                        </div>
                    ) : (
                        <div className="bg-slate-950 rounded-lg p-4 max-h-[400px] overflow-y-auto font-mono text-sm space-y-1">
                            {importLog.map((log, i) => (
                                <div
                                    key={i}
                                    className={
                                        log.includes('✅') ? 'text-green-400' :
                                            log.includes('❌') ? 'text-red-400' :
                                                log.includes('⚠️') ? 'text-yellow-400' :
                                                    log.includes('🔄') || log.includes('🎮') || log.includes('🎰') || log.includes('⚡') ? 'text-blue-400' :
                                                        'text-slate-300'
                                    }
                                >
                                    {log}
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
