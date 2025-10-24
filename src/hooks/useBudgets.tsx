import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export function useBudgets(accountId?: string) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: budgets, isLoading } = useQuery({
    queryKey: ['budgets', accountId],
    queryFn: async () => {
      const params = accountId ? `?account_id=${accountId}` : '';
      const response = await api.get(`/budgets${params}`);
      return response.data.budgets || [];
    },
  });

  const createBudget = useMutation({
    mutationFn: async (data: any) => api.post('/budgets', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast({ title: 'Orçamento criado com sucesso' });
    },
  });

  const updateBudget = useMutation({
    mutationFn: async ({ id, ...data }: any) => api.put(`/budgets/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast({ title: 'Orçamento atualizado' });
    },
  });

  const deleteBudget = useMutation({
    mutationFn: async (id: string) => api.delete(`/budgets/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast({ title: 'Orçamento excluído' });
    },
  });

  return { budgets: budgets || [], isLoading, createBudget, updateBudget, deleteBudget };
}
