import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';

export interface Goal {
  id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline?: string;
  status: 'active' | 'completed' | 'paused';
  icon?: string;
  color?: string;
  badges: string[];
  created_at: string;
}

export function useGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const parseGoal = (g: any): Goal => ({
    ...g,
    badges: Array.isArray(g.badges) ? g.badges : [],
  });

  const fetchGoals = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase.from('goals').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      if (error) throw error;
      setGoals(data?.map(parseGoal) || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch goals');
    } finally {
      setLoading(false);
    }
  };

  const addGoal = async (goal: { name: string; target_amount: number; deadline?: string; color?: string }) => {
    if (!user) return { error: 'Not authenticated' };
    try {
      const { data, error } = await supabase.from('goals').insert({ ...goal, user_id: user.id, current_amount: 0, status: 'active', badges: [] }).select().single();
      if (error) throw error;
      setGoals((prev) => [parseGoal(data), ...prev]);
      return { data };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to add goal' };
    }
  };

  const updateGoal = async (id: string, updates: Partial<Goal>) => {
    try {
      const { data, error } = await supabase.from('goals').update(updates).eq('id', id).select().single();
      if (error) throw error;
      setGoals((prev) => prev.map((g) => (g.id === id ? parseGoal(data) : g)));
      return { data };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to update goal' };
    }
  };

  const addToGoal = async (id: string, amount: number) => {
    const goal = goals.find((g) => g.id === id);
    if (!goal) return { error: 'Goal not found' };
    const newAmount = goal.current_amount + amount;
    const badges = [...goal.badges];
    const progress = (newAmount / goal.target_amount) * 100;
    if (progress >= 25 && !badges.includes('25%')) badges.push('25%');
    if (progress >= 50 && !badges.includes('50%')) badges.push('50%');
    if (progress >= 100 && !badges.includes('100%')) badges.push('100%');
    const status = progress >= 100 ? 'completed' : 'active';
    return updateGoal(id, { current_amount: newAmount, badges, status });
  };

  const deleteGoal = async (id: string) => {
    try {
      const { error } = await supabase.from('goals').delete().eq('id', id);
      if (error) throw error;
      setGoals((prev) => prev.filter((g) => g.id !== id));
      return { success: true };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to delete goal' };
    }
  };

  useEffect(() => { fetchGoals(); }, [user]);

  return { goals, loading, error, addGoal, updateGoal, addToGoal, deleteGoal, refetch: fetchGoals };
}
