'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Wifi, WifiOff, Loader2, Package, HelpCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useChat } from '@/hooks/useChat';
import { useAuthStore } from '@/stores/auth.store';
import { ordersApi } from '@/lib/api/orders.api';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Order } from '@/types';

type ChatScreen = 'topic-selection' | 'chat';

export function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [inputText, setInputText] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [screen, setScreen] = useState<ChatScreen>('topic-selection');
    const [recentOrders, setRecentOrders] = useState<Order[]>([]);
    const [loadingOrders, setLoadingOrders] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { user, isAuthenticated } = useAuthStore();
    const {
        isConnected,
        isLoading,
        messages,
        conversation,
        sendMessage,
        loadMessages,
        createOrGetConversation
    } = useChat({ autoConnect: isAuthenticated });

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) scrollToBottom();
    }, [messages, isOpen]);

    // Load recent orders when widget opens
    useEffect(() => {
        if (isOpen && isAuthenticated && !conversation) {
            setLoadingOrders(true);
            ordersApi.getUserOrders({ limit: 5 })
                .then(res => {
                    // Handle AxiosResponse structure
                    const responseData = (res as any)?.data;
                    const ordersArray = responseData?.data || responseData || [];
                    setRecentOrders(Array.isArray(ordersArray) ? ordersArray : []);
                })
                .catch(console.error)
                .finally(() => setLoadingOrders(false));

            // Check for existing conversation
            createOrGetConversation().then(conv => {
                if (conv) {
                    loadMessages(conv.id);
                    setScreen('chat');
                }
            });
        }
    }, [isOpen, isAuthenticated, conversation, createOrGetConversation, loadMessages]);

    // Quick start chat with order context (1-click)
    const handleStartOrderChat = async (order: Order) => {
        const conv = await createOrGetConversation({
            type: 'ORDER',
            orderId: order.id
        });
        if (conv) {
            loadMessages(conv.id);
            setScreen('chat');
        }
    };

    // Start general chat
    const handleStartGeneralChat = async () => {
        const conv = await createOrGetConversation({ type: 'GENERAL' });
        if (conv) {
            loadMessages(conv.id);
            setScreen('chat');
        }
    };

    const handleSend = async () => {
        if (!inputText.trim() || isSending) return;

        setIsSending(true);
        try {
            await sendMessage(inputText);
            setInputText('');
        } catch (error) {
            console.error('Failed to send message:', error);
        } finally {
            setIsSending(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
            PENDING: { label: 'Chờ xử lý', variant: 'secondary' },
            PAID: { label: 'Đã thanh toán', variant: 'default' },
            PROCESSING: { label: 'Đang xử lý', variant: 'outline' },
            COMPLETED: { label: 'Hoàn thành', variant: 'default' },
            CANCELLED: { label: 'Đã hủy', variant: 'destructive' },
        };
        const config = statusMap[status] || { label: status, variant: 'outline' as const };
        return <Badge variant={config.variant} className="text-[10px] h-4">{config.label}</Badge>;
    };

    // Not authenticated - show login prompt
    if (!isAuthenticated) {
        return (
            <div className="fixed bottom-6 right-6 z-50">
                {isOpen ? (
                    <Card className="w-[380px] max-w-[calc(100vw-3rem)] shadow-2xl border-primary/20">
                        <CardHeader className="flex flex-row items-center justify-between p-4 bg-primary text-primary-foreground rounded-t-lg">
                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                <MessageCircle className="h-4 w-4" /> Hỗ trợ trực tuyến
                            </CardTitle>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-primary-foreground hover:bg-primary-foreground/20"
                                onClick={() => setIsOpen(false)}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </CardHeader>
                        <CardContent className="p-6 text-center">
                            <p className="text-muted-foreground mb-4">
                                Vui lòng đăng nhập để sử dụng tính năng chat hỗ trợ.
                            </p>
                            <Button asChild>
                                <a href="/login">Đăng nhập</a>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <Button
                        size="lg"
                        className="rounded-full h-14 w-14 shadow-xl"
                        onClick={() => setIsOpen(true)}
                    >
                        <MessageCircle className="h-6 w-6" />
                        <span className="sr-only">Mở Chat</span>
                    </Button>
                )}
            </div>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {isOpen ? (
                <Card className="w-[380px] max-w-[calc(100vw-3rem)] shadow-2xl border-primary/20">
                    <CardHeader className="flex flex-row items-center justify-between p-4 bg-primary text-primary-foreground rounded-t-lg">
                        <CardTitle className="text-sm font-medium flex items-center gap-2">
                            {screen === 'chat' && conversation && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-5 w-5 text-primary-foreground hover:bg-primary-foreground/20 mr-1"
                                    onClick={() => setScreen('topic-selection')}
                                >
                                    <ArrowLeft className="h-3 w-3" />
                                </Button>
                            )}
                            <MessageCircle className="h-4 w-4" />
                            Hỗ trợ trực tuyến
                            {isConnected ? (
                                <Wifi className="h-3 w-3 text-green-300" />
                            ) : (
                                <WifiOff className="h-3 w-3 text-yellow-300" />
                            )}
                        </CardTitle>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-primary-foreground hover:bg-primary-foreground/20"
                            onClick={() => setIsOpen(false)}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </CardHeader>

                    {/* Topic Selection Screen */}
                    {screen === 'topic-selection' && !conversation && (
                        <CardContent className="p-4">
                            <p className="text-sm text-center text-muted-foreground mb-4">
                                💬 Bạn cần hỗ trợ gì?
                            </p>

                            {/* Recent Orders Section */}
                            {recentOrders.length > 0 && (
                                <div className="mb-4">
                                    <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                                        <Package className="h-3 w-3" /> ĐƠN HÀNG GẦN ĐÂY
                                    </p>
                                    <div className="space-y-2">
                                        {recentOrders.slice(0, 3).map(order => (
                                            <button
                                                key={order.id}
                                                onClick={() => handleStartOrderChat(order)}
                                                className="w-full p-3 rounded-lg border hover:border-primary hover:bg-primary/5 transition-colors text-left group"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium text-sm">#{order.orderNumber}</span>
                                                    {getStatusBadge(order.status)}
                                                </div>
                                                <div className="flex items-center justify-between mt-1">
                                                    <span className="text-xs text-muted-foreground truncate max-w-[180px]">
                                                        {order.items?.[0]?.productName || 'Đơn hàng'}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true, locale: vi })}
                                                    </span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {loadingOrders && (
                                <div className="flex justify-center py-4">
                                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                                </div>
                            )}

                            {/* General Support Section */}
                            <div>
                                <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                                    <HelpCircle className="h-3 w-3" /> TƯ VẤN CHUNG
                                </p>
                                <div className="grid grid-cols-1 gap-2">
                                    <Button
                                        variant="outline"
                                        className="justify-start text-sm h-10"
                                        onClick={handleStartGeneralChat}
                                        disabled={isLoading}
                                    >
                                        <MessageCircle className="h-4 w-4 mr-2" />
                                        Hỏi về sản phẩm & dịch vụ
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="justify-start text-sm h-10"
                                        onClick={handleStartGeneralChat}
                                        disabled={isLoading}
                                    >
                                        💳 Thanh toán & Hoàn tiền
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="justify-start text-sm h-10"
                                        onClick={handleStartGeneralChat}
                                        disabled={isLoading}
                                    >
                                        🎯 Vấn đề khác
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    )}

                    {/* Chat Screen */}
                    {(screen === 'chat' || conversation) && (
                        <>
                            <CardContent className="p-0">
                                <ScrollArea className="h-[300px] p-4">
                                    {isLoading ? (
                                        <div className="flex justify-center items-center h-full">
                                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                        </div>
                                    ) : messages.length === 0 ? (
                                        <div className="text-center text-muted-foreground text-sm py-8">
                                            <p>Xin chào {user?.fullName || 'bạn'}!</p>
                                            <p className="mt-1">Bạn cần hỗ trợ gì?</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {messages.map((msg) => (
                                                <div
                                                    key={msg.id}
                                                    className={`flex ${msg.senderType === 'USER' ? 'justify-end' : 'justify-start'}`}
                                                >
                                                    <div
                                                        className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${msg.senderType === 'USER'
                                                            ? 'bg-primary text-primary-foreground'
                                                            : msg.senderType === 'SYSTEM'
                                                                ? 'bg-blue-100 dark:bg-blue-900/30 text-foreground'
                                                                : 'bg-muted text-foreground'
                                                            }`}
                                                    >
                                                        {msg.senderType !== 'USER' && (
                                                            <div className="text-[10px] font-medium mb-1 opacity-70">
                                                                {msg.senderType === 'SYSTEM' ? '🤖 Bot' : '👤 Hỗ trợ'}
                                                            </div>
                                                        )}
                                                        {msg.content}
                                                        <div className={`text-[10px] mt-1 opacity-70 ${msg.senderType === 'USER' ? 'text-right' : 'text-left'}`}>
                                                            {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true, locale: vi })}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            <div ref={messagesEndRef} />
                                        </div>
                                    )}
                                </ScrollArea>
                            </CardContent>
                            <CardFooter className="p-3 border-t">
                                <form
                                    className="flex w-full items-center gap-2"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        handleSend();
                                    }}
                                >
                                    <Input
                                        placeholder="Nhập tin nhắn..."
                                        value={inputText}
                                        onChange={(e) => setInputText(e.target.value)}
                                        className="flex-1 focus-visible:ring-1"
                                        disabled={isSending}
                                    />
                                    <Button type="submit" size="icon" disabled={!inputText.trim() || isSending}>
                                        {isSending ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Send className="h-4 w-4" />
                                        )}
                                    </Button>
                                </form>
                            </CardFooter>
                        </>
                    )}
                </Card>
            ) : (
                <Button
                    size="lg"
                    className="rounded-full h-14 w-14 shadow-xl relative"
                    onClick={() => setIsOpen(true)}
                >
                    <MessageCircle className="h-6 w-6" />
                    <span className="sr-only">Mở Chat</span>
                    {/* Unread indicator */}
                    {conversation && conversation.unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                            {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                        </span>
                    )}
                </Button>
            )}
        </div>
    );
}
