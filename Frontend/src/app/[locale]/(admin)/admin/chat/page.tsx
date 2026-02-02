'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageCircle, Send, User, Loader2, RefreshCw, X as CloseIcon } from 'lucide-react';
import { useAdminChat } from '@/hooks/useChat';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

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

    // Load conversations on mount
    useEffect(() => {
        setIsLoading(true);
        loadConversations().finally(() => setIsLoading(false));
    }, [loadConversations]);

    // Load messages when conversation is selected
    useEffect(() => {
        if (activeConversation) {
            loadMessages(activeConversation.id);
        }
    }, [activeConversation, loadMessages]);

    const handleSendReply = async () => {
        if (!inputText.trim() || !activeConversation) return;

        setIsSending(true);
        try {
            await sendReply(activeConversation.id, inputText);
            setInputText('');
        } catch (error) {
            toast.error('Không thể gửi tin nhắn');
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Chat hỗ trợ</h2>
                    <p className="text-muted-foreground flex items-center gap-2">
                        Quản lý các cuộc hội thoại với khách hàng
                        <Badge variant={isConnected ? 'default' : 'secondary'} className="text-xs">
                            {isConnected ? '🟢 Online' : '🔴 Offline'}
                        </Badge>
                    </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => loadConversations()}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Làm mới
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
                {/* Conversations List */}
                <Card className="lg:col-span-1">
                    <CardHeader className="py-3">
                        <CardTitle className="text-base flex items-center gap-2">
                            <MessageCircle className="h-4 w-4" />
                            Cuộc hội thoại
                            {conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0) > 0 && (
                                <Badge variant="destructive" className="ml-1">
                                    {conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0)} tin chưa đọc
                                </Badge>
                            )}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <ScrollArea className="h-[calc(100vh-320px)]">
                            {isLoading ? (
                                <div className="flex justify-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : conversations.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground text-sm">
                                    Chưa có cuộc hội thoại nào
                                </div>
                            ) : (
                                <div className="divide-y">
                                    {conversations.map((conv) => (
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
                                                    <p className="text-xs text-muted-foreground truncate">
                                                        {conv.messages?.[0]?.content || 'Chưa có tin nhắn'}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {conv.lastMessageAt
                                                            ? formatDistanceToNow(new Date(conv.lastMessageAt), { addSuffix: true, locale: vi })
                                                            : 'Mới tạo'
                                                        }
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
                            <CardHeader className="py-3 border-b flex-row items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={activeConversation.user?.avatar || undefined} />
                                        <AvatarFallback>
                                            <User className="h-4 w-4" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <CardTitle className="text-base">
                                            {activeConversation.user?.fullName || activeConversation.user?.email || 'Khách'}
                                        </CardTitle>
                                        <p className="text-xs text-muted-foreground">{activeConversation.user?.email}</p>
                                    </div>
                                </div>
                                <Badge variant={activeConversation.status === 'OPEN' ? 'default' : 'secondary'}>
                                    {activeConversation.status === 'OPEN' ? 'Đang mở' : 'Đã đóng'}
                                </Badge>
                            </CardHeader>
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
                                <div className="p-3 border-t">
                                    <form
                                        className="flex gap-2"
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            handleSendReply();
                                        }}
                                    >
                                        <Input
                                            placeholder="Nhập tin nhắn trả lời..."
                                            value={inputText}
                                            onChange={(e) => setInputText(e.target.value)}
                                            disabled={isSending || activeConversation.status === 'CLOSED'}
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
