'use client';

import { useEffect, useState, useRef } from 'react';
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
    RotateCcw,
    Bot
} from 'lucide-react';
import { useAdminChat } from '@/hooks/useChat';
import { chatApi, QuickReplyTemplate, StaffMember } from '@/lib/api/chat.api';
import { formatDistanceToNow, differenceInMinutes } from 'date-fns';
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
        escalations,
        clearEscalations,
    } = useAdminChat();

    const [inputText, setInputText] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<string>('ALL');
    const [filterType, setFilterType] = useState<string>('ALL'); // ALL or UNREAD

    // Quick replies & staff
    const [quickReplies, setQuickReplies] = useState<QuickReplyTemplate[]>([]);
    const [staffList, setStaffList] = useState<StaffMember[]>([]);
    const [showQuickReplies, setShowQuickReplies] = useState(false);
    const [isAssigning, setIsAssigning] = useState(false);
    const [isResolving, setIsResolving] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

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

    // Show toast when AI escalates a conversation to admin
    useEffect(() => {
        if (escalations.length > 0) {
            escalations.forEach(esc => {
                toast.warning('🔔 Khách hàng cần hỗ trợ!', {
                    description: esc.reason,
                    duration: 10000,
                });
            });
            clearEscalations();
        }
    }, [escalations, clearEscalations]);

    // Load messages when conversation is selected
    useEffect(() => {
        if (activeConversation) {
            loadMessages(activeConversation.id);
            // Mark conversation as read
            if (activeConversation.unreadCount > 0) {
                chatApi.markAsRead(activeConversation.id).then(() => {
                    loadConversations(); // Refresh list to clear badge
                }).catch(console.error);
            }
        }
    }, [activeConversation, loadMessages, loadConversations]);

    // Auto-scroll to bottom of messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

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

    const handleUnassign = async () => {
        if (!activeConversation) return;

        setIsAssigning(true);
        try {
            await chatApi.unassignConversation(activeConversation.id);
            toast.success('🤖 Đã chuyển lại cho AI');
            loadConversations();
        } catch (error) {
            toast.error('Không thể chuyển cho AI');
        } finally {
            setIsAssigning(false);
        }
    };

    // Filter conversations
    const filteredConversations = conversations.filter(c => {
        if (filterStatus !== 'ALL' && c.status !== filterStatus) return false;
        if (filterType === 'UNREAD' && (c.unreadCount || 0) <= 0) return false;
        return true;
    });

    // Stats
    const openCount = conversations.filter(c => c.status === 'OPEN').length;
    const unreadCount = conversations.filter(c => (c.unreadCount || 0) > 0).length;

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'OPEN': return <Badge className="bg-green-500">Đang mở</Badge>;
            case 'PENDING': return <Badge className="bg-yellow-500">Chờ xử lý</Badge>;
            case 'RESOLVED': return <Badge className="bg-blue-500">Đã giải quyết</Badge>;
            case 'CLOSED': return <Badge variant="secondary">Đã đóng</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };


    // Wait time badge with urgency colors
    const getWaitTimeBadge = (conv: typeof conversations[0]) => {
        if (conv.status !== 'OPEN' || !conv.lastMessageAt) return null;
        const lastMsg = conv.messages?.[0]; // last message
        // Only show wait time if last message is from USER (admin hasn't replied yet)
        if (lastMsg?.senderType === 'ADMIN') return null;

        const minutesAgo = differenceInMinutes(new Date(), new Date(conv.lastMessageAt));
        let color = 'text-green-600 bg-green-50'; // < 10 min
        let icon = '🟢';
        if (minutesAgo > 30) {
            color = 'text-red-600 bg-red-50';
            icon = '🔴';
        } else if (minutesAgo > 10) {
            color = 'text-yellow-600 bg-yellow-50';
            icon = '🟡';
        }
        return (
            <Badge variant="outline" className={`text-[10px] h-4 px-1 ${color}`}>
                {icon} Chờ {minutesAgo < 1 ? '<1' : minutesAgo}p
            </Badge>
        );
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
                            <SelectItem value="PENDING">🟡 Chờ xử lý</SelectItem>
                            <SelectItem value="RESOLVED">✅ Đã giải quyết</SelectItem>
                            <SelectItem value="CLOSED">⚪ Đã đóng</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={filterType} onValueChange={setFilterType}>
                        <SelectTrigger className="w-[150px]">
                            <SelectValue placeholder="Loại" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">Tất cả</SelectItem>
                            <SelectItem value="UNREAD">📩 Chưa đọc</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm" onClick={() => loadConversations()}>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Làm mới
                    </Button>
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)] overflow-hidden">
                {/* Conversations List */}
                <Card className="lg:col-span-1 flex flex-col overflow-hidden">
                    <CardHeader className="py-3">
                        <CardTitle className="text-base flex items-center gap-2">
                            <MessageCircle className="h-4 w-4" />
                            Cuộc hội thoại ({filteredConversations.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-hidden">
                        <ScrollArea className="h-full">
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
                                                        {getWaitTimeBadge(conv)}
                                                        {conv.status === 'RESOLVED' && (
                                                            <Badge variant="secondary" className="text-[10px] h-4 px-1 bg-blue-100 text-blue-700">✅ Resolved</Badge>
                                                        )}
                                                        {conv.status === 'PENDING' && (
                                                            <Badge variant="secondary" className="text-[10px] h-4 px-1 bg-yellow-100 text-yellow-700">⏳ Chờ admin</Badge>
                                                        )}
                                                        {conv.messages?.[0]?.senderType === 'SYSTEM' && (
                                                            <Badge variant="outline" className="text-[10px] h-4 px-1 bg-indigo-50 text-indigo-600">🤖 Bot</Badge>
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
                <Card className="lg:col-span-2 flex flex-col overflow-hidden">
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
                                            <DropdownMenuItem onClick={handleUnassign}>
                                                <span className="mr-2">🤖</span>
                                                Giao cho AI (tự động)
                                            </DropdownMenuItem>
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
                            <CardContent className="flex-1 p-0 flex flex-col overflow-hidden">
                                <div className="flex-1 min-h-0 overflow-hidden">
                                    <ScrollArea className="h-full p-4">
                                    <div className="space-y-4">
                                        {messages.map((msg) => {
                                            // Distinguish AI bot vs System messages
                                            const isAI = msg.senderType === 'SYSTEM' && msg.senderId === 'AI';
                                            const isSystem = msg.senderType === 'SYSTEM' && msg.senderId !== 'AI';

                                            return (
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
                                                                : isAI
                                                                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-foreground border border-indigo-200 dark:border-indigo-800'
                                                                    : isSystem
                                                                        ? 'bg-amber-50 dark:bg-amber-900/20 text-foreground border border-amber-200 dark:border-amber-800'
                                                                        : 'bg-muted text-foreground'
                                                        )}
                                                    >
                                                        {msg.senderType !== 'ADMIN' && (
                                                            <div className={cn(
                                                                "text-[10px] font-medium mb-1 flex items-center gap-1",
                                                                isAI ? 'text-indigo-600 dark:text-indigo-400'
                                                                    : isSystem ? 'text-amber-600 dark:text-amber-400'
                                                                        : 'opacity-70'
                                                            )}>
                                                                {isAI && <Bot className="h-3 w-3" />}
                                                                {isAI ? 'AI Bot' : isSystem ? '⚙️ Hệ thống' : '👤 Khách hàng'}
                                                            </div>
                                                        )}
                                                        <div className="whitespace-pre-wrap">{msg.content}</div>

                                                        {/* Render ACTION_BUTTONS (read-only for admin) */}
                                                        {msg.contentType === 'ACTION_BUTTONS' && msg.attachments?.buttons && (
                                                            <div className="flex flex-wrap gap-2 mt-2">
                                                                {msg.attachments.buttons.map((btn: any, idx: number) => (
                                                                    <Button
                                                                        key={idx}
                                                                        size="sm"
                                                                        variant={btn.variant === 'primary' ? 'default' : 'outline'}
                                                                        className="text-xs h-7 px-3 opacity-60 cursor-not-allowed"
                                                                        disabled
                                                                    >
                                                                        {btn.label}
                                                                    </Button>
                                                                ))}
                                                                {msg.attachments?.disabled && (
                                                                    <span className="text-[10px] opacity-50 w-full">✔ Đã xử lý</span>
                                                                )}
                                                            </div>
                                                        )}

                                                        <div className={cn(
                                                            "text-[10px] mt-1 opacity-70",
                                                            msg.senderType === 'ADMIN' ? 'text-right' : 'text-left'
                                                        )}>
                                                            {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true, locale: vi })}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={messagesEndRef} />
                                    </div>
                                </ScrollArea>
                                </div>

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
