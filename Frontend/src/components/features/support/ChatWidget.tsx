'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Wifi, WifiOff, Loader2, Package, HelpCircle, ArrowLeft, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useChat } from '@/hooks/useChat';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { ordersApi } from '@/lib/api/orders.api';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { cn } from '@/lib/utils';

// Types
interface Order {
    id: string;
    orderNumber: string;
    status: string;
    createdAt: string;
    items?: Array<{ productName?: string }>;
}

type ChatScreen = 'topic-selection' | 'chat';

// Typing Indicator Component
function TypingIndicator() {
    return (
        <div className="flex justify-start">
            <div className="bg-muted rounded-lg px-3 py-2 text-sm">
                <div className="flex gap-1 items-center">
                    <span className="text-[10px] font-medium opacity-70 mr-1">👤 Hỗ trợ</span>
                    <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
            </div>
        </div>
    );
}

// Message Status Component
function MessageStatus({ status }: { status?: string }) {
    switch (status) {
        case 'SENT':
            return <span className="text-[10px]" title="Đã gửi">✓</span>;
        case 'DELIVERED':
            return <span className="text-[10px]" title="Đã nhận">✓✓</span>;
        case 'READ':
            return <span className="text-[10px] text-blue-500" title="Đã đọc">✓✓</span>;
        default:
            return <span className="text-[10px]" title="Đang gửi">○</span>;
    }
}

export function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [inputText, setInputText] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [screen, setScreen] = useState<ChatScreen>('topic-selection');
    const [recentOrders, setRecentOrders] = useState<Order[]>([]);
    const [loadingOrders, setLoadingOrders] = useState(false);
    const [showScrollButton, setShowScrollButton] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    const { user, isAuthenticated } = useAuthStore();
    const isCartOpen = useCartStore((state) => state.isCartOpen);
    const {
        isConnected,
        isLoading,
        messages,
        conversation,
        sendMessage,
        loadMessages,
        createOrGetConversation
    } = useChat({ autoConnect: isAuthenticated });

    const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
        messagesEndRef.current?.scrollIntoView({ behavior });
    }, []);

    // Check if scrolled to bottom
    const handleScroll = useCallback((e: Event) => {
        const target = e.target as HTMLElement;
        const isNearBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 100;
        setShowScrollButton(!isNearBottom);
    }, []);

    // Attach scroll listener
    useEffect(() => {
        const scrollContainer = scrollAreaRef.current?.querySelector('[data-radix-scroll-area-viewport]');
        if (scrollContainer) {
            scrollContainer.addEventListener('scroll', handleScroll);
            return () => scrollContainer.removeEventListener('scroll', handleScroll);
        }
    }, [handleScroll, isOpen]);

    // Auto-scroll on new messages
    useEffect(() => {
        if (isOpen && messages.length > 0) {
            const lastMessage = messages[messages.length - 1];
            // Auto-scroll if user sent the message or if already near bottom
            if (lastMessage.senderType === 'USER' || !showScrollButton) {
                scrollToBottom();
            }
        }
    }, [messages, isOpen, showScrollButton, scrollToBottom]);

    // Simulate typing indicator when waiting for response
    useEffect(() => {
        if (isSending) {
            const timer = setTimeout(() => setIsTyping(true), 500);
            return () => clearTimeout(timer);
        } else {
            setIsTyping(false);
        }
    }, [isSending]);

    // Turn off typing when new message arrives
    useEffect(() => {
        if (messages.length > 0) {
            const lastMessage = messages[messages.length - 1];
            if (lastMessage.senderType !== 'USER') {
                setIsTyping(false);
            }
        }
    }, [messages]);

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
    // Hide chat widget when cart sidebar is open
    if (isCartOpen) return null;

    if (!isAuthenticated) {
        return (
            <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-[9999] flex flex-col items-end max-w-[calc(100vw-2rem)]">
                {isOpen ? (
                    <Card className="w-[calc(100vw-2rem)] sm:w-[380px] shadow-2xl border-primary/20 p-0 gap-0 overflow-hidden">
                        <CardHeader className="flex flex-row items-center justify-between p-4 bg-primary text-primary-foreground">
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
        <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-[9999] flex flex-col items-end max-w-[calc(100vw-2rem)]">
            {isOpen ? (
                <Card className="w-[calc(100vw-2rem)] sm:w-[380px] shadow-2xl border-primary/20 p-0 gap-0 overflow-hidden bg-background/95 backdrop-blur-sm">
                    <CardHeader className="flex flex-row items-center justify-between p-4 bg-primary text-primary-foreground">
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
                            <CardContent className="p-0 relative">
                                <ScrollArea ref={scrollAreaRef} className="h-[300px] sm:h-[450px] p-4">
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
                                                    className={cn(
                                                        "flex",
                                                        msg.senderType === 'USER' ? 'justify-end' : 'justify-start'
                                                    )}
                                                >
                                                    <div
                                                        className={cn(
                                                            "max-w-[85%] rounded-lg px-3 py-2 text-sm break-words",
                                                            msg.senderType === 'USER'
                                                                ? 'bg-primary text-primary-foreground'
                                                                : msg.senderType === 'SYSTEM'
                                                                    ? 'bg-blue-100 dark:bg-blue-900/30 text-foreground'
                                                                    : 'bg-muted text-foreground'
                                                        )}
                                                    >
                                                        {msg.senderType !== 'USER' && (
                                                            <div className="text-[10px] font-medium mb-1 opacity-70">
                                                                {msg.senderType === 'SYSTEM' ? '🤖 Bot' : '👤 Hỗ trợ'}
                                                            </div>
                                                        )}
                                                        {msg.content}
                                                        <div className={cn(
                                                            "text-[10px] mt-1 opacity-70 flex items-center gap-1",
                                                            msg.senderType === 'USER' ? 'justify-end' : 'justify-start'
                                                        )}>
                                                            {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true, locale: vi })}
                                                            {msg.senderType === 'USER' && (
                                                                <MessageStatus status={(msg as any).status} />
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}

                                            {/* Typing Indicator */}
                                            {isTyping && <TypingIndicator />}

                                            <div ref={messagesEndRef} />
                                        </div>
                                    )}
                                </ScrollArea>

                                {/* Scroll to bottom button */}
                                {showScrollButton && (
                                    <Button
                                        size="icon"
                                        variant="secondary"
                                        className="absolute bottom-2 right-4 h-8 w-8 rounded-full shadow-lg"
                                        onClick={() => scrollToBottom()}
                                    >
                                        <ArrowDown className="h-4 w-4" />
                                    </Button>
                                )}
                            </CardContent>
                            <CardFooter className="p-3 border-t">
                                <form
                                    className="flex w-full items-end gap-2"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        if (inputText.length <= 500) handleSend();
                                    }}
                                >
                                    <div className="flex-1 relative">
                                        <Input
                                            placeholder="Nhập tin nhắn..."
                                            value={inputText}
                                            onChange={(e) => {
                                                if (e.target.value.length <= 500) {
                                                    setInputText(e.target.value);
                                                }
                                            }}
                                            className="w-full focus-visible:ring-1 pr-12"
                                            disabled={isSending}
                                        />
                                        <span className={cn(
                                            "absolute right-2 top-1/2 -translate-y-1/2 text-[10px] pointer-events-none",
                                            inputText.length >= 450 ? 'text-destructive' : 'text-muted-foreground'
                                        )}>
                                            {inputText.length}/500
                                        </span>
                                    </div>
                                    <Button type="submit" size="icon" disabled={!inputText.trim() || isSending || inputText.length > 500}>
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
