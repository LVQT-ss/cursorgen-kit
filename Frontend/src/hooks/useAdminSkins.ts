import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminSkinsApi } from '@/lib/api/admin/skins.api';
import { toast } from 'sonner';

export function useAdminSkins() {
    const queryClient = useQueryClient();

    const requestsQuery = useQuery({
        queryKey: ['admin', 'skins', 'requests'],
        queryFn: async () => {
            const res = await adminSkinsApi.getTradeRequests();
            return (res as any).data || [];
        }
    });

    const completeMutation = useMutation({
        mutationFn: adminSkinsApi.completeTrade,
        onSuccess: () => {
            toast.success('Trade request completed');
            queryClient.invalidateQueries({ queryKey: ['admin', 'skins'] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to complete trade');
        }
    });

    return {
        requests: requestsQuery.data || [],
        loading: requestsQuery.isLoading,
        refetch: requestsQuery.refetch,
        completeTrade: completeMutation.mutateAsync,
        isProcessing: completeMutation.isPending
    };
}
