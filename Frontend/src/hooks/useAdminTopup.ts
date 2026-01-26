import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminTopupApi } from '@/lib/api/admin/topup.api';
import { toast } from 'sonner';

export function useAdminTopup() {
    const queryClient = useQueryClient();

    const requestsQuery = useQuery({
        queryKey: ['admin', 'topup', 'pending'],
        queryFn: async () => {
            const res = await adminTopupApi.getPendingRequests();
            return (res as any).data || [];
        }
    });

    const completeMutation = useMutation({
        mutationFn: adminTopupApi.completeRequest,
        onSuccess: () => {
            toast.success('Topup marked as COMPLETED');
            queryClient.invalidateQueries({ queryKey: ['admin', 'topup'] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to complete request');
        }
    });

    const failMutation = useMutation({
        mutationFn: ({ id, note }: { id: string; note: string }) => adminTopupApi.failRequest(id, note),
        onSuccess: () => {
            toast.success('Topup marked as FAILED');
            queryClient.invalidateQueries({ queryKey: ['admin', 'topup'] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to reject request');
        }
    });

    const getCredentials = async (id: string) => {
        try {
            const res = await adminTopupApi.getCredentials(id);
            return (res as any).data;
        } catch (error: any) {
            toast.error('Failed to decrypt credentials');
            throw error;
        }
    };

    return {
        requests: requestsQuery.data || [],
        loading: requestsQuery.isLoading,
        refetch: requestsQuery.refetch,
        completeRequest: completeMutation.mutateAsync,
        failRequest: failMutation.mutateAsync,
        getCredentials,
        isProcessing: completeMutation.isPending || failMutation.isPending
    };
}
