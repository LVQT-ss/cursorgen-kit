import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supportApi } from '@/lib/api/support.api';
import { toast } from 'sonner';

export function useSupport() {
    const queryClient = useQueryClient();

    const conversationsQuery = useQuery({
        queryKey: ['chat', 'conversations'],
        queryFn: async () => {
            const res = await supportApi.getConversations();
            return (res as any).data || [];
        }
    });

    const notificationsQuery = useQuery({
        queryKey: ['notifications'],
        queryFn: async () => {
            const res = await supportApi.getNotifications();
            return (res as any).data || [];
        }
    });

    const unreadCountQuery = useQuery({
        queryKey: ['notifications', 'unread'],
        queryFn: async () => {
            const res = await supportApi.getUnreadCount();
            return (res as any).unreadCount || 0;
        },
        refetchInterval: 30000 // Poll every 30s
    });

    const createConversationMutation = useMutation({
        mutationFn: supportApi.createConversation,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
        },
        onError: () => toast.error('Failed to create conversation')
    });

    const sendMessageMutation = useMutation({
        mutationFn: ({ id, content }: { id: string; content: string }) => supportApi.sendMessage(id, content),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['chat', variables.id] });
        }
    });

    const markReadMutation = useMutation({
        mutationFn: supportApi.markAllRead,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        }
    });

    const getMessages = (conversationId: string) => {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        return useQuery({
            queryKey: ['chat', conversationId],
            queryFn: async () => {
                const res = await supportApi.getMessages(conversationId);
                return (res as any).data || [];
            },
            enabled: !!conversationId,
            refetchInterval: 5000 // Poll every 5s for messages
        });
    };

    return {
        conversations: conversationsQuery.data || [],
        notifications: notificationsQuery.data || [],
        unreadCount: unreadCountQuery.data || 0,
        createConversation: createConversationMutation.mutateAsync,
        sendMessage: sendMessageMutation.mutateAsync,
        markAllRead: markReadMutation.mutateAsync,
        getMessages
    };
}
