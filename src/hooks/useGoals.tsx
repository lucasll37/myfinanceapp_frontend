import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export function useGoals(accountId?: string) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: goals, isLoading } = useQuery({
    queryKey: ['goals', accountId],
    queryFn: async () => {
      const params = accountId ? `?account_id=${accountId}` : '';
      const response = await api.get(`/goals${params}`);
      return response.data.goals || [];
    },
  });

  const createGoal = useMutation({
    mutationFn: async (data: any) => api.post('/goals', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast({ title: 'Meta criada com sucesso' });
    },
  });

  const updateGoal = useMutation({
    mutationFn: async ({ id, ...data }: any) => api.put(`/goals/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast({ title: 'Meta atualizada' });
    },
  });

  const deleteGoal = useMutation({
    mutationFn: async (id: string) => api.delete(`/goals/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast({ title: 'Meta excluída' });
    },
  });

  return { goals: goals || [], isLoading, createGoal, updateGoal, deleteGoal };
}
