import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export function useAccounts() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: accounts, isLoading } = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => {
      try {
        const response = await api.get('/accounts');
        return response.data.accounts || [];
      } catch (error: any) {
        console.error('Erro ao buscar contas:', error);
        return [];
      }
    },
  });

  const createAccount = useMutation({
    mutationFn: async (data: any) => {
      const response = await api.post('/accounts', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      toast({
        title: 'Conta criada',
        description: 'Conta criada com sucesso',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro',
        description: error.response?.data?.error || 'Erro ao criar conta',
        variant: 'destructive',
      });
    },
  });

  const updateAccount = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const response = await api.put(`/accounts/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      toast({
        title: 'Conta atualizada',
        description: 'Conta atualizada com sucesso',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro',
        description: error.response?.data?.error || 'Erro ao atualizar conta',
        variant: 'destructive',
      });
    },
  });

  const deleteAccount = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/accounts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      toast({
        title: 'Conta excluída',
        description: 'Conta excluída com sucesso',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro',
        description: error.response?.data?.error || 'Erro ao excluir conta',
        variant: 'destructive',
      });
    },
  });

  return {
    accounts: accounts || [],
    isLoading,
    createAccount,
    updateAccount,
    deleteAccount,
  };
}
