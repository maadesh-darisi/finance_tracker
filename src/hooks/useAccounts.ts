import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';

export interface Account {
  id: string;
  name: string;
  type: 'bank' | 'credit_card' | 'wallet' | 'investment';
  balance: number;
  institution?: string;
  account_number?: string;
  color?: string;
  icon?: string;
  is_active: boolean;
  created_at: string;
}

export function useAccounts() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAccounts(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch accounts');
    } finally {
      setLoading(false);
    }
  };

  const addAccount = async (account: Omit<Account, 'id' | 'created_at' | 'is_active'>) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { data, error } = await supabase
        .from('accounts')
        .insert({
          ...account,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      setAccounts((prev) => [data, ...prev]);
      return { data };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to add account' };
    }
  };

  const updateAccount = async (id: string, updates: Partial<Account>) => {
    try {
      const { data, error } = await supabase
        .from('accounts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setAccounts((prev) => prev.map((a) => (a.id === id ? data : a)));
      return { data };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to update account' };
    }
  };

  const deleteAccount = async (id: string) => {
    try {
      const { error } = await supabase.from('accounts').delete().eq('id', id);
      if (error) throw error;
      setAccounts((prev) => prev.filter((a) => a.id !== id));
      return { success: true };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to delete account' };
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, [user]);

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);

  return {
    accounts,
    loading,
    error,
    totalBalance,
    addAccount,
    updateAccount,
    deleteAccount,
    refetch: fetchAccounts,
  };
}
