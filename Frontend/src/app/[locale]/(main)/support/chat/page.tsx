"use client";

import { useSupport } from '@/hooks/useSupport';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';

export default function SupportPage() {
    const { conversations, createConversation, sendMessage, getMessages } = useSupport();
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [msgText, setMsgText] = useState('');

    const activeConversation = conversations.find((c: any) => c.id === selectedId) || conversations[0];
    const { data: messages } = getMessages(activeConversation?.id || '');

    const handleCreate = async () => {
        const res = await createConversation();
        // Force refresh or handle new conv
    };

    const handleSend = async () => {
        if (!activeConversation || !msgText.trim()) return;
        await sendMessage({ id: activeConversation.id, content: msgText });
        setMsgText('');
    };

    return (
        <div className="container py-10 grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
            <Card className="col-span-1 flex flex-col">
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        Conversations
                        <Button size="sm" onClick={handleCreate}>New</Button>
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 overflow-hidden p-0">
                    <ScrollArea className="h-full">
                        {conversations.map((c: any) => (
                            <div
                                key={c.id}
                                className={`p-4 border-b cursor-pointer hover:bg-slate-50 ${selectedId === c.id ? 'bg-slate-100' : ''}`}
                                onClick={() => setSelectedId(c.id)}
                            >
                                <div className="font-semibold">Support Ticket #{c.id.slice(-4)}</div>
                                <div className="text-xs text-muted-foreground">{new Date(c.lastMessageAt || Date.now()).toLocaleDateString()}</div>
                            </div>
                        ))}
                        {conversations.length === 0 && (
                            <div className="p-4 text-center text-muted-foreground">No conversations</div>
                        )}
                    </ScrollArea>
                </CardContent>
            </Card>

            <Card className="col-span-2 flex flex-col">
                <CardHeader>
                    <CardTitle>
                        {activeConversation ? `Ticket #${activeConversation.id.slice(-4)}` : 'Select a ticket'}
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col p-0">
                    <ScrollArea className="flex-1 p-4">
                        <div className="space-y-4">
                            {messages?.map((m: any) => (
                                <div key={m.id} className={`flex ${m.senderType === 'USER' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] p-3 rounded-lg ${m.senderType === 'USER' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>
                                        {m.content}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                    <div className="p-4 border-t flex gap-2">
                        <Input
                            value={msgText}
                            onChange={e => setMsgText(e.target.value)}
                            placeholder="Type a message..."
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                        />
                        <Button onClick={handleSend} disabled={!activeConversation}>
                            <Send className="h-4 w-4" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
