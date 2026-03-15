'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Wifi, WifiOff, Loader2, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useChat } from '@/hooks/useChat';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { usePendingDepositStore } from '@/stores/pending-deposit.store';
import { chatApi } from '@/lib/api/chat.api';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { cn } from '@/lib/utils';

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
            return null;
    }
}

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [inputText, setInputText] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [showScrollButton, setShowScrollButton] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    const { user } = useAuthStore();
    const isAuthenticated = !!user;
    const { isCartOpen } = useCartStore();

    const {
        isConnected,
        isLoading,
        messages,
        conversation,
        hasMoreMessages,
        sendMessage,
        initChat,
        loadMoreMessages,
        resetChat,
    } = useChat({ autoConnect: isAuthenticated });

    // Track if chat has been initialized for this session
    const chatInitRef = useRef<string | null>(null);

    // Reset when user changes
    const prevUserIdRef = useRef<string | undefined>(user?.id);
    useEffect(() => {
        if (prevUserIdRef.current !== user?.id) {
            setInputText('');
            setIsOpen(false);
            chatInitRef.current = null;
            prevUserIdRef.current = user?.id;
        }
    }, [user?.id]);

    const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
        messagesEndRef.current?.scrollIntoView({ behavior });
    }, []);

    // Listen for open-chat-widget event (from MobileBottomNav)
    useEffect(() => {
        const handler = () => setIsOpen(true);
        window.addEventListener('open-chat-widget', handler);
        return () => window.removeEventListener('open-chat-widget', handler);
    }, []);

    // Check if scrolled to bottom
    const handleScroll = useCallback((e: Event) => {
        const target = e.target as HTMLElement;
        const isNearBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 100;
        setShowScrollButton(!isNearBottom);
    }, []);

    // Attach scroll listener to ScrollArea viewport
    useEffect(() => {
        if (!isOpen) return;
        const viewport = scrollAreaRef.current?.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.addEventListener('scroll', handleScroll);
            return () => viewport.removeEventListener('scroll', handleScroll);
        }
    }, [isOpen, handleScroll]);

    // Auto-scroll on new messages
    useEffect(() => {
        if (messages.length > 0) {
            const lastMsg = messages[messages.length - 1];
            if (lastMsg.senderType === 'USER') {
                scrollToBottom('instant');
            } else {
                scrollToBottom();
            }

            // Detect typing indicator
            if (lastMsg.senderType === 'SYSTEM' || lastMsg.senderType === 'ADMIN') {
                setIsTyping(false);
            }
        }
    }, [messages, scrollToBottom]);

    // Init chat when widget opens (single-thread: get or create conversation)
    useEffect(() => {
        if (isOpen && isAuthenticated && chatInitRef.current !== user?.id) {
            chatInitRef.current = user?.id || null;
            initChat();
        }
    }, [isOpen, isAuthenticated, user?.id, initChat]);

    // Send message
    const handleSend = async () => {
        if (!inputText.trim() || isSending) return;

        setIsSending(true);
        setIsTyping(true); // Show typing indicator while waiting for AI
        try {
            await sendMessage(inputText);
            setInputText('');
        } catch (error) {
            console.error('Failed to send message:', error);
            setIsTyping(false);
        } finally {
            setIsSending(false);
        }
    };

    // Handle action button click
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const { openDialog: openDepositDialog } = usePendingDepositStore();

    const [disabledButtons, setDisabledButtons] = useState<Set<string>>(new Set());

    const disableButtonMessage = (msgId: string) => {
        setDisabledButtons(prev => new Set(prev).add(msgId));
    };

    const handleActionButton = async (msgId: string, action: string, data?: any) => {
        if (!conversation || actionLoading) return;

        if (action === 'OPEN_DEPOSIT') {
            openDepositDialog();
            disableButtonMessage(msgId);
            try { await chatApi.chatAction(conversation.id, action, data, msgId); } catch {}
            return;
        }

        if (action === 'DISMISS') {
            disableButtonMessage(msgId);
            try { await chatApi.chatAction(conversation.id, action, data, msgId); } catch {}
            return;
        }

        setActionLoading(msgId + action);
        try {
            await chatApi.chatAction(conversation.id, action, data, msgId);
            disableButtonMessage(msgId);
        } catch (error) {
            console.error('Action failed:', error);
        } finally {
            setActionLoading(null);
        }
    };

    // Hide chat widget when cart sidebar is open
    if (isCartOpen) return null;

    // Not authenticated - show login prompt
    if (!isAuthenticated) {
        return (
            <div className={cn(
                "z-[9999] flex flex-col items-end",
                isOpen
                    ? "fixed inset-0 md:inset-auto md:bottom-6 md:right-6 md:max-w-[calc(100vw-2rem)]"
                    : "fixed bottom-20 right-4 md:bottom-6 md:right-6 max-w-[calc(100vw-2rem)]"
            )}>
                {isOpen ? (
                    <Card className={cn(
                        "shadow-2xl border-primary/20 p-0 gap-0 overflow-hidden flex flex-col",
                        "w-full h-full md:w-[380px] md:h-auto md:rounded-xl",
                        "rounded-none md:rounded-xl"
                    )}>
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
                        <CardContent className="flex-1 p-6 flex items-center justify-center">
                            <div className="text-center">
                                <p className="text-muted-foreground mb-4">
                                    Vui lòng đăng nhập để sử dụng tính năng chat hỗ trợ.
                                </p>
                                <Button asChild>
                                    <a href="/login">Đăng nhập</a>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Button
                        size="lg"
                        className="hidden md:flex rounded-full h-14 w-14 shadow-xl"
                        onClick={() => setIsOpen(true)}
                    >
                        <MessageCircle className="h-6 w-6" />
                        <span className="sr-only">Mở Chat</span>
                    </Button>
                )}
            </div>
        );
    }

    // Authenticated - single thread chat
    return (
        <div className={cn(
            "z-[9999] flex flex-col items-end",
            isOpen
                ? "fixed inset-0 md:inset-auto md:bottom-6 md:right-6 md:max-w-[calc(100vw-2rem)]"
                : "fixed bottom-20 right-4 md:bottom-6 md:right-6 max-w-[calc(100vw-2rem)]"
        )}>
            {isOpen ? (
                <Card className={cn(
                    "shadow-2xl border-primary/20 p-0 gap-0 overflow-hidden flex flex-col",
                    "w-full h-full md:w-[380px] md:h-[550px] md:rounded-xl",
                    "rounded-none md:rounded-xl"
                )}>
                    {/* Header */}
                    <CardHeader className="flex flex-row items-center justify-between p-4 bg-primary text-primary-foreground">
                        <CardTitle className="text-sm font-medium flex items-center gap-2">
                            <MessageCircle className="h-4 w-4" />
                            Hỗ trợ trực tuyến
                            {isConnected ? (
                                <Wifi className="h-3 w-3 text-green-300" />
                            ) : (
                                <WifiOff className="h-3 w-3 text-red-300" />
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

                    {/* Messages */}
                    <CardContent className="flex-1 p-0 relative overflow-hidden min-h-0">
                        <ScrollArea ref={scrollAreaRef} className="h-full md:h-[450px] p-4">
                            {isLoading && messages.length === 0 ? (
                                <div className="flex justify-center items-center h-full">
                                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="text-center text-muted-foreground text-sm py-8">
                                    <p>Xin chào {user?.fullName || 'bạn'}! 👋</p>
                                    <p className="mt-1">Bạn cần hỗ trợ gì? Hãy nhắn tin cho chúng tôi.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {/* Load more button */}
                                    {hasMoreMessages && (
                                        <div className="flex justify-center">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-xs"
                                                onClick={() => loadMoreMessages()}
                                                disabled={isLoading}
                                            >
                                                {isLoading ? (
                                                    <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                                ) : null}
                                                Tải thêm tin nhắn cũ
                                            </Button>
                                        </div>
                                    )}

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
                                                <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{
                                                    __html: msg.content
                                                        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                                                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                                }} />

                                                {/* Action Buttons */}
                                                {msg.contentType === 'ACTION_BUTTONS' && msg.attachments?.buttons && (() => {
                                                    const isDisabled = !!msg.attachments?.disabled || disabledButtons.has(msg.id);
                                                    return (
                                                        <div className="flex flex-wrap gap-2 mt-2">
                                                            {msg.attachments.buttons.map((btn, idx) => (
                                                                <Button
                                                                    key={idx}
                                                                    size="sm"
                                                                    variant={btn.variant === 'primary' ? 'default' : 'outline'}
                                                                    className={cn(
                                                                        'text-xs h-7 px-3',
                                                                        isDisabled && 'opacity-50 cursor-not-allowed'
                                                                    )}
                                                                    disabled={isDisabled || actionLoading === msg.id + btn.action}
                                                                    onClick={() => handleActionButton(msg.id, btn.action, btn.data)}
                                                                >
                                                                    {actionLoading === msg.id + btn.action ? (
                                                                        <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                                                    ) : null}
                                                                    {btn.label}
                                                                </Button>
                                                            ))}
                                                            {isDisabled && (
                                                                <span className="text-[10px] opacity-50 w-full">✔ Đã xử lý</span>
                                                            )}
                                                        </div>
                                                    );
                                                })()}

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

                    {/* Input */}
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
                </Card>
            ) : (
                <Button
                    size="lg"
                    className="hidden md:flex rounded-full h-14 w-14 shadow-xl relative"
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
