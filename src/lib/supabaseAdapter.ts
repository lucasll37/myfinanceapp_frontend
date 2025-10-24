import { api } from './api';

// Tipo para callback de mudança de autenticação
type AuthChangeCallback = (event: string, session: any) => void;

// Simular funcionalidade do Supabase Auth
class AuthAdapter {
  private listeners: AuthChangeCallback[] = [];

  async getUser() {
    try {
      const response = await api.get('/auth/me');
      return { 
        data: { 
          user: response.data.user 
        }, 
        error: null 
      };
    } catch (error: any) {
      return { 
        data: { user: null }, 
        error: error.response?.data || error 
      };
    }
  }

  async signInWithPassword({ email, password }: { email: string; password: string }) {
    try {
      const response = await api.post('/auth/login', { email, password });
      
      // Salvar token
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
      }
      
      // Notificar listeners
      this.notifyListeners('SIGNED_IN', response.data);
      
      return { 
        data: {
          user: response.data.user,
          session: {
            access_token: response.data.token,
            user: response.data.user
          }
        }, 
        error: null 
      };
    } catch (error: any) {
      return { 
        data: { user: null, session: null }, 
        error: error.response?.data || error 
      };
    }
  }

  async signUp({ email, password, options }: { 
    email: string; 
    password: string;
    options?: { data?: any }
  }) {
    try {
      const response = await api.post('/auth/register', { 
        email, 
        password,
        full_name: options?.data?.full_name || ''
      });
      
      // Salvar token
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
      }
      
      // Notificar listeners
      this.notifyListeners('SIGNED_UP', response.data);
      
      return { 
        data: {
          user: response.data.user,
          session: {
            access_token: response.data.token,
            user: response.data.user
          }
        }, 
        error: null 
      };
    } catch (error: any) {
      return { 
        data: { user: null, session: null }, 
        error: error.response?.data || error 
      };
    }
  }

  async signOut() {
    try {
      localStorage.removeItem('authToken');
      
      // Notificar listeners
      this.notifyListeners('SIGNED_OUT', null);
      
      return { error: null };
    } catch (error: any) {
      return { error };
    }
  }

  onAuthStateChange(callback: AuthChangeCallback) {
    // Adicionar listener
    this.listeners.push(callback);

    // Verificar estado inicial
    this.checkInitialAuth(callback);

    // Retornar função de unsubscribe
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            this.listeners = this.listeners.filter(cb => cb !== callback);
          }
        }
      }
    };
  }

  private async checkInitialAuth(callback: AuthChangeCallback) {
    const token = localStorage.getItem('authToken');
    
    if (token) {
      try {
        const response = await api.get('/auth/me');
        callback('INITIAL_SESSION', {
          access_token: token,
          user: response.data.user
        });
      } catch (error) {
        // Token inválido, remover
        localStorage.removeItem('authToken');
        callback('SIGNED_OUT', null);
      }
    } else {
      callback('SIGNED_OUT', null);
    }
  }

  private notifyListeners(event: string, session: any) {
    this.listeners.forEach(callback => {
      callback(event, session);
    });
  }
}

// Adapter para simular cliente Supabase mas usar sua API local
export const supabase = {
  auth: new AuthAdapter(),
  
  from: (table: string) => ({
    select: (columns: string = '*') => {
      const query: any = {
        filters: {},
        orderBy: null,
        limit: null,
      };

      const builder = {
        eq: (column: string, value: any) => {
          query.filters[column] = value;
          return builder;
        },
        
        order: (column: string, options?: { ascending?: boolean }) => {
          query.orderBy = { column, ascending: options?.ascending ?? true };
          return builder;
        },
        
        limit: (count: number) => {
          query.limit = count;
          return builder;
        },
        
        single: async () => {
          try {
            const params = new URLSearchParams();
            Object.keys(query.filters).forEach(key => {
              params.append(key, query.filters[key]);
            });
            
            const response = await api.get(`/${table}?${params.toString()}`);
            const data = Array.isArray(response.data) ? response.data[0] : response.data;
            return { data, error: null };
          } catch (error: any) {
            return { data: null, error: error.response?.data || error };
          }
        },
        
        then: async (resolve: any) => {
          try {
            const params = new URLSearchParams();
            Object.keys(query.filters).forEach(key => {
              params.append(key, query.filters[key]);
            });
            
            if (query.orderBy) {
              params.append('orderBy', query.orderBy.column);
              params.append('ascending', query.orderBy.ascending.toString());
            }
            
            if (query.limit) {
              params.append('limit', query.limit.toString());
            }
            
            const response = await api.get(`/${table}?${params.toString()}`);
            resolve({ data: response.data, error: null });
          } catch (error: any) {
            resolve({ data: null, error: error.response?.data || error });
          }
        }
      };

      return builder;
    },
    
    insert: (data: any) => ({
      select: () => ({
        single: async () => {
          try {
            const response = await api.post(`/${table}`, data);
            return { data: response.data, error: null };
          } catch (error: any) {
            return { data: null, error: error.response?.data || error };
          }
        }
      })
    }),
    
    update: (data: any) => ({
      eq: (column: string, value: any) => ({
        select: () => ({
          single: async () => {
            try {
              const response = await api.put(`/${table}/${value}`, data);
              return { data: response.data, error: null };
            } catch (error: any) {
              return { data: null, error: error.response?.data || error };
            }
          }
        })
      })
    }),
    
    delete: () => ({
      eq: (column: string, value: any) => ({
        then: async (resolve: any) => {
          try {
            await api.delete(`/${table}/${value}`);
            resolve({ error: null });
          } catch (error: any) {
            resolve({ error: error.response?.data || error });
          }
        }
      })
    })
  })
};

export default supabase;
