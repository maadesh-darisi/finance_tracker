import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';

export interface Transaction {
  id: string;
  account_id: string;
  amount: number;
  category: 'food' | 'transport' | 'shopping' | 'bills' | 'entertainment' | 'health' | 'education' | 'income' | 'investment' | 'transfer' | 'other';
  description?: string;
  merchant?: string;
  transaction_date: string;
  is_recurring: boolean;
  is_flagged: boolean;
  created_at: string;
}

export function useTransactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('transaction_date', { ascending: false })
        .limit(100);

      if (error) throw error;
      setTransactions(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'created_at' | 'is_recurring' | 'is_flagged'>) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { data, error } = await supabase
        .from('transactions')
        .insert({
          ...transaction,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      setTransactions((prev) => [data, ...prev]);
      return { data };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to add transaction' };
    }
  };

  const deleteTransaction = async (transactionId: string) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', transactionId)
        .eq('user_id', user.id);

      if (error) throw error;
      setTransactions((prev) => prev.filter(t => t.id !== transactionId));
      return { success: true };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to delete transaction' };
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [user]);

  // Calculate spending by category
  const spendingByCategory = transactions
    .filter((t) => t.amount < 0)
    .reduce((acc, t) => {
      const category = t.category;
      acc[category] = (acc[category] || 0) + Math.abs(t.amount);
      return acc;
    }, {} as Record<string, number>);

  const totalSpending = Object.values(spendingByCategory).reduce((sum, val) => sum + val, 0);
  const totalIncome = transactions.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);

  return {
    transactions,
    loading,
    error,
    spendingByCategory,
    totalSpending,
    totalIncome,
    addTransaction,
    deleteTransaction,
    refetch: fetchTransactions,
  };
}
