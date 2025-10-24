import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export function useInvestments(accountId?: string) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: investments, isLoading } = useQuery({
    queryKey: ['investments', accountId],
    queryFn: async () => {
      const params = accountId ? `?account_id=${accountId}` : '';
      const response = await api.get(`/investments${params}`);
      return response.data.investments || [];
    },
  });

  const createInvestment = useMutation({
    mutationFn: async (data: any) => api.post('/investments', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      toast({ title: 'Investimento criado' });
    },
  });

  const updateInvestment = useMutation({
    mutationFn: async ({ id, ...data }: any) => api.put(`/investments/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      toast({ title: 'Investimento atualizado' });
    },
  });

  const deleteInvestment = useMutation({
    mutationFn: async (id: string) => api.delete(`/investments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      toast({ title: 'Investimento excluído' });
    },
  });

  return { investments: investments || [], isLoading, createInvestment, updateInvestment, deleteInvestment };
}
