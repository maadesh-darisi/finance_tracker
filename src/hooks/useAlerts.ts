import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';

export interface Alert {
  id: string;
  type: 'low_balance' | 'bill_due' | 'overspending' | 'fraud_detected' | 'goal_milestone' | 'investment_update';
  title: string;
  message: string;
  is_read: boolean;
  metadata: Record<string, any>;
  created_at: string;
}

export function useAlerts() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  const parseAlert = (a: any): Alert => ({ ...a, metadata: typeof a.metadata === 'object' && a.metadata !== null ? a.metadata : {} });

  const fetchAlerts = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase.from('alerts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50);
      if (error) throw error;
      setAlerts(data?.map(parseAlert) || []);
    } catch (err) {
      console.error('Failed to fetch alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    await supabase.from('alerts').update({ is_read: true }).eq('id', id);
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, is_read: true } : a)));
  };

  const createAlert = async (alert: Omit<Alert, 'id' | 'is_read' | 'created_at' | 'metadata'>) => {
    if (!user) return;
    const { data, error } = await supabase.from('alerts').insert({ ...alert, user_id: user.id, metadata: {} }).select().single();
    if (!error && data) setAlerts((prev) => [parseAlert(data), ...prev]);
  };

  useEffect(() => { fetchAlerts(); }, [user]);

  const unreadCount = alerts.filter((a) => !a.is_read).length;
  return { alerts, loading, unreadCount, markAsRead, createAlert, refetch: fetchAlerts };
}
