'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    MessageCircle,
    Send,
    User,
    Loader2,
    RefreshCw,
    CheckCircle,
    MoreVertical,
    UserPlus,
    Zap,
    RotateCcw
} from 'lucide-react';
import { useAdminChat } from '@/hooks/useChat';
import { chatApi, QuickReplyTemplate, StaffMember } from '@/lib/api/chat.api';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Quick Reply Categories with Vietnamese labels
const QUICK_REPLY_CATEGORIES = [
    { value: 'GREETING', label: '👋 Lời chào' },
    { value: 'PAYMENT', label: '💳 Thanh toán' },
    { value: 'ORDER', label: '📦 Đơn hàng' },
    { value: 'CLOSING', label: '👋 Kết thúc' },
    { value: 'GENERAL', label: '💬 Chung' },
];

export default function AdminChatPage() {
    const {
        isConnected,
        conversations,
        loadConversations,
        activeConversation,
        setActiveConversation,
        messages,
        loadMessages,
        sendReply,
    } = useAdminChat();

    const [inputText, setInputText] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<string>('ALL');
    const [filterType, setFilterType] = useState<string>('ALL');

    // Quick replies & staff
    const [quickReplies, setQuickReplies] = useState<QuickReplyTemplate[]>([]);
    const [staffList, setStaffList] = useState<StaffMember[]>([]);
    const [showQuickReplies, setShowQuickReplies] = useState(false);
    const [isAssigning, setIsAssigning] = useState(false);
    const [isResolving, setIsResolving] = useState(false);

    // Load initial data
    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                await Promise.all([
                    loadConversations(),
                    loadQuickReplies(),
                    loadStaffList(),
                ]);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [loadConversations]);

    // Load messages when conversation is selected
    useEffect(() => {
        if (activeConversation) {
            loadMessages(activeConversation.id);
        }
    }, [activeConversation, loadMessages]);

    const loadQuickReplies = async () => {
        try {
            const replies = await chatApi.getQuickReplies();
            setQuickReplies(replies);
        } catch (error) {
            console.error('Failed to load quick replies:', error);
        }
    };

    const loadStaffList = async () => {
        try {
            const staff = await chatApi.getStaffList();
            setStaffList(staff);
        } catch (error) {
            console.error('Failed to load staff list:', error);
        }
    };

    const handleSendReply = async () => {
        if (!inputText.trim() || !activeConversation) return;

        setIsSending(true);
        try {
            await sendReply(activeConversation.id, inputText);
            setInputText('');
            setShowQuickReplies(false);
        } catch (error) {
            toast.error('Không thể gửi tin nhắn');
        } finally {
            setIsSending(false);
        }
    };

    const handleQuickReply = (reply: QuickReplyTemplate) => {
        setInputText(reply.content);
        setShowQuickReplies(false);
    };

    const handleAssignStaff = async (staffId: string) => {
        if (!activeConversation) return;

        setIsAssigning(true);
        try {
            await chatApi.assignConversation(activeConversation.id, staffId);
            toast.success('Đã giao cuộc hội thoại');
            loadConversations();
        } catch (error) {
            toast.error('Không thể giao cuộc hội thoại');
        } finally {
            setIsAssigning(false);
        }
    };

    const handleResolve = async () => {
        if (!activeConversation) return;

        setIsResolving(true);
        try {
            await chatApi.resolveConversation(activeConversation.id);
            toast.success('Đã đánh dấu giải quyết xong');
            loadConversations();
            // Update local state
            setActiveConversation({ ...activeConversation, status: 'RESOLVED' });
        } catch (error) {
            toast.error('Không thể đánh dấu giải quyết');
        } finally {
            setIsResolving(false);
        }
    };

    const handleReopen = async () => {
        if (!activeConversation) return;

        try {
            await chatApi.reopenConversation(activeConversation.id);
            toast.success('Đã mở lại cuộc hội thoại');
            loadConversations();
            setActiveConversation({ ...activeConversation, status: 'OPEN' });
        } catch (error) {
            toast.error('Không thể mở lại cuộc hội thoại');
        }
    };

    // Filter conversations
    const filteredConversations = conversations.filter(c => {
        if (filterStatus !== 'ALL' && c.status !== filterStatus) return false;
        if (filterType === 'UNREAD' && (c.unreadCount || 0) <= 0) return false;
        if (filterType === 'ORDER' && !c.orderId) return false;
        if (filterType === 'GENERAL' && c.type !== 'GENERAL') return false;
        return true;
    });

    // Stats
    const openCount = conversations.filter(c => c.status === 'OPEN').length;
    const unreadCount = conversations.filter(c => (c.unreadCount || 0) > 0).length;

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'OPEN': return <Badge className="bg-green-500">Đang mở</Badge>;
            case 'RESOLVED': return <Badge className="bg-blue-500">Đã giải quyết</Badge>;
            case 'CLOSED': return <Badge variant="secondary">Đã đóng</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Chat hỗ trợ</h2>
                    <p className="text-muted-foreground flex items-center gap-2">
                        Quản lý cuộc hội thoại với khách hàng
                        <Badge variant={isConnected ? 'default' : 'secondary'} className="text-xs">
                            {isConnected ? '🟢 Online' : '🔴 Offline'}
                        </Badge>
                        {openCount > 0 && (
                            <Badge variant="outline">{openCount} đang mở</Badge>
                        )}
                        {unreadCount > 0 && (
                            <Badge variant="destructive">{unreadCount} chưa đọc</Badge>
                        )}
                    </p>
                </div>
                <div className="flex gap-2 flex-wrap">
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                        <SelectTrigger className="w-[150px]">
                            <SelectValue placeholder="Trạng thái" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
                            <SelectItem value="OPEN">🟢 Đang mở</SelectItem>
                            <SelectItem value="RESOLVED">✅ Đã giải quyết</SelectItem>
                            <SelectItem value="CLOSED">⚪ Đã đóng</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={filterType} onValueChange={setFilterType}>
                        <SelectTrigger className="w-[150px]">
                            <SelectValue placeholder="Loại" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">Tất cả loại</SelectItem>
                            <SelectItem value="UNREAD">📩 Chưa đọc</SelectItem>
                            <SelectItem value="ORDER">📦 Đơn hàng</SelectItem>
                            <SelectItem value="GENERAL">💬 Tư vấn</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm" onClick={() => loadConversations()}>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Làm mới
                    </Button>
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
                {/* Conversations List */}
                <Card className="lg:col-span-1">
                    <CardHeader className="py-3">
                        <CardTitle className="text-base flex items-center gap-2">
                            <MessageCircle className="h-4 w-4" />
                            Cuộc hội thoại ({filteredConversations.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <ScrollArea className="h-[calc(100vh-320px)]">
                            {isLoading ? (
                                <div className="flex justify-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : filteredConversations.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground text-sm">
                                    Không có cuộc hội thoại
                                </div>
                            ) : (
                                <div className="divide-y">
                                    {filteredConversations.map((conv) => (
                                        <button
                                            key={conv.id}
                                            className={cn(
                                                "w-full p-3 text-left hover:bg-muted/50 transition-colors",
                                                activeConversation?.id === conv.id && "bg-muted"
                                            )}
                                            onClick={() => setActiveConversation(conv)}
                                        >
                                            <div className="flex items-start gap-3">
                                                <Avatar className="h-10 w-10">
                                                    <AvatarImage src={conv.user?.avatar || undefined} />
                                                    <AvatarFallback>
                                                        {conv.user?.fullName?.[0] || conv.user?.email?.[0]?.toUpperCase() || 'U'}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between">
                                                        <p className="font-medium text-sm truncate">
                                                            {conv.user?.fullName || conv.user?.email || 'Khách'}
                                                        </p>
                                                        {conv.unreadCount > 0 && (
                                                            <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                                                                {conv.unreadCount}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-wrap gap-1 mt-1">
                                                        {conv.status === 'RESOLVED' && (
                                                            <Badge variant="secondary" className="text-[10px] h-4 px-1 bg-blue-100 text-blue-700">✅ Resolved</Badge>
                                                        )}
                                                        {conv.order && (
                                                            <Badge variant="secondary" className="text-[10px] h-4 px-1 text-blue-600 bg-blue-50">#{conv.order.orderNumber}</Badge>
                                                        )}
                                                        {conv.domainType && (
                                                            <Badge variant="outline" className="text-[10px] h-4 px-1">{conv.domainType.code}</Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground truncate mt-1">
                                                        {conv.messages?.[0]?.content || 'Chưa có tin nhắn'}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {conv.lastMessageAt
                                                            ? formatDistanceToNow(new Date(conv.lastMessageAt), { addSuffix: true, locale: vi })
                                                            : 'Mới tạo'}
                                                    </p>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Chat Window */}
                <Card className="lg:col-span-2 flex flex-col">
                    {activeConversation ? (
                        <>
                            {/* Chat Header */}
                            <CardHeader className="py-3 border-b flex-row items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={activeConversation.user?.avatar || undefined} />
                                        <AvatarFallback>
                                            <User className="h-4 w-4" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <CardTitle className="text-base">
                                                {activeConversation.user?.fullName || activeConversation.user?.email || 'Khách'}
                                            </CardTitle>
                                            {getStatusBadge(activeConversation.status)}
                                        </div>
                                        <p className="text-xs text-muted-foreground">{activeConversation.user?.email}</p>
                                    </div>
                                </div>

                                {/* Actions Menu */}
                                <div className="flex items-center gap-2">
                                    {/* Resolve/Reopen Button */}
                                    {activeConversation.status === 'OPEN' ? (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={handleResolve}
                                            disabled={isResolving}
                                        >
                                            {isResolving ? (
                                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                            ) : (
                                                <CheckCircle className="h-4 w-4 mr-2" />
                                            )}
                                            Đánh dấu xong
                                        </Button>
                                    ) : (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={handleReopen}
                                        >
                                            <RotateCcw className="h-4 w-4 mr-2" />
                                            Mở lại
                                        </Button>
                                    )}

                                    {/* Assign Staff Menu */}
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button size="sm" variant="outline" disabled={isAssigning}>
                                                {isAssigning ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <UserPlus className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Giao cho</DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            {staffList.length === 0 ? (
                                                <DropdownMenuItem disabled>Không có nhân viên</DropdownMenuItem>
                                            ) : (
                                                staffList.map(staff => (
                                                    <DropdownMenuItem
                                                        key={staff.id}
                                                        onClick={() => handleAssignStaff(staff.id)}
                                                    >
                                                        <Avatar className="h-6 w-6 mr-2">
                                                            <AvatarFallback className="text-xs">
                                                                {staff.fullName?.[0] || staff.email[0].toUpperCase()}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        {staff.fullName || staff.email}
                                                        <Badge variant="outline" className="ml-2 text-xs">{staff.role}</Badge>
                                                    </DropdownMenuItem>
                                                ))
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    {/* More Actions */}
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button size="sm" variant="ghost">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => chatApi.closeConversation(activeConversation.id)}>
                                                Đóng cuộc hội thoại
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </CardHeader>

                            {/* Messages */}
                            <CardContent className="flex-1 p-0 flex flex-col">
                                <ScrollArea className="flex-1 p-4">
                                    <div className="space-y-4">
                                        {messages.map((msg) => (
                                            <div
                                                key={msg.id}
                                                className={cn(
                                                    "flex",
                                                    msg.senderType === 'ADMIN' ? 'justify-end' : 'justify-start'
                                                )}
                                            >
                                                <div
                                                    className={cn(
                                                        "max-w-[70%] rounded-lg px-3 py-2 text-sm",
                                                        msg.senderType === 'ADMIN'
                                                            ? 'bg-primary text-primary-foreground'
                                                            : msg.senderType === 'SYSTEM'
                                                                ? 'bg-blue-100 dark:bg-blue-900/30 text-foreground'
                                                                : 'bg-muted text-foreground'
                                                    )}
                                                >
                                                    {msg.senderType !== 'ADMIN' && (
                                                        <div className="text-[10px] font-medium mb-1 opacity-70">
                                                            {msg.senderType === 'SYSTEM' ? '🤖 Bot' : '👤 Khách hàng'}
                                                        </div>
                                                    )}
                                                    {msg.content}
                                                    <div className={cn(
                                                        "text-[10px] mt-1 opacity-70",
                                                        msg.senderType === 'ADMIN' ? 'text-right' : 'text-left'
                                                    )}>
                                                        {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true, locale: vi })}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </ScrollArea>

                                {/* Quick Replies Panel */}
                                {showQuickReplies && (
                                    <div className="border-t p-3 bg-muted/30">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm font-medium">Tin nhắn nhanh</span>
                                            <Button variant="ghost" size="sm" onClick={() => setShowQuickReplies(false)}>
                                                ✕
                                            </Button>
                                        </div>
                                        <ScrollArea className="h-32">
                                            <div className="grid grid-cols-2 gap-2">
                                                {quickReplies.map(reply => (
                                                    <Button
                                                        key={reply.id}
                                                        variant="outline"
                                                        size="sm"
                                                        className="justify-start h-auto py-2 text-left"
                                                        onClick={() => handleQuickReply(reply)}
                                                    >
                                                        <div>
                                                            <div className="font-medium text-xs">{reply.title}</div>
                                                            <div className="text-[10px] text-muted-foreground truncate max-w-[150px]">
                                                                {reply.content}
                                                            </div>
                                                        </div>
                                                    </Button>
                                                ))}
                                            </div>
                                            {quickReplies.length === 0 && (
                                                <p className="text-center text-muted-foreground text-sm py-4">
                                                    Chưa có tin nhắn mẫu
                                                </p>
                                            )}
                                        </ScrollArea>
                                    </div>
                                )}

                                {/* Input Area */}
                                <div className="p-3 border-t">
                                    <form
                                        className="flex gap-2"
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            handleSendReply();
                                        }}
                                    >
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            onClick={() => setShowQuickReplies(!showQuickReplies)}
                                            title="Tin nhắn nhanh"
                                        >
                                            <Zap className="h-4 w-4" />
                                        </Button>
                                        <Input
                                            placeholder="Nhập tin nhắn trả lời..."
                                            value={inputText}
                                            onChange={(e) => setInputText(e.target.value)}
                                            disabled={isSending || activeConversation.status === 'CLOSED'}
                                            className="flex-1"
                                        />
                                        <Button
                                            type="submit"
                                            disabled={!inputText.trim() || isSending || activeConversation.status === 'CLOSED'}
                                        >
                                            {isSending ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <Send className="h-4 w-4" />
                                            )}
                                        </Button>
                                    </form>
                                </div>
                            </CardContent>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-muted-foreground">
                            <div className="text-center">
                                <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>Chọn một cuộc hội thoại để bắt đầu</p>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
