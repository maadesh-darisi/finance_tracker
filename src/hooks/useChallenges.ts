import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';

export interface Challenge {
  id: string;
  creator_id: string;
  title: string;
  description?: string;
  type: 'no_spend' | 'savings_goal' | 'spending_limit' | 'investment_club';
  target_amount?: number;
  category?: string;
  start_date: string;
  end_date: string;
  is_public: boolean;
  max_participants: number;
  entry_fee: number;
  prize_pool: number;
  rules: any;
  metadata: any;
  status: 'active' | 'completed' | 'failed' | 'paused';
  participant_count?: number;
  user_participation?: {
    current_progress: number;
    status: string;
    rank?: number;
  };
}

export interface ChallengeParticipant {
  id: string;
  challenge_id: string;
  user_id: string;
  current_progress: number;
  status: string;
  rank?: number;
  full_name?: string;
  avatar_url?: string;
}

export function useChallenges() {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [myChallenges, setMyChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchChallenges = async () => {
    if (!user) return;
    
    try {
      // Check if challenges table exists
      const { error: tableError } = await supabase
        .from('challenges')
        .select('id')
        .limit(1);
      
      if (tableError && tableError.message.includes('does not exist')) {
        console.log('Challenges table not found - database setup required');
        setLoading(false);
        return;
      }
      
      // Fetch public challenges and user's own challenges
      const { data: challengesData, error } = await supabase
        .from('challenges')
        .select(`
          *,
          challenge_participants!inner(count),
          challenge_participants!left(
            current_progress,
            status,
            rank
          )
        `)
        .or(`is_public.eq.true,creator_id.eq.${user.id}`)
        .eq('challenge_participants.user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Separate public challenges and user's challenges
      const publicChallenges = challengesData?.filter(c => c.is_public || c.creator_id !== user.id) || [];
      const userChallenges = challengesData?.filter(c => c.creator_id === user.id) || [];

      setChallenges(publicChallenges);
      setMyChallenges(userChallenges);
    } catch (error) {
      console.error('Error fetching challenges:', error);
    } finally {
      setLoading(false);
    }
  };

  const createChallenge = async (challengeData: Partial<Challenge>) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      // Check if challenges table exists
      const { error: tableError } = await supabase
        .from('challenges')
        .select('id')
        .limit(1);
      
      if (tableError && tableError.message.includes('does not exist')) {
        return { error: 'Database setup required. Please run the migration first.' };
      }

      const { data, error } = await supabase
        .from('challenges')
        .insert({
          ...challengeData,
          creator_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      // Auto-join creator to their own challenge
      await joinChallenge(data.id);
      
      fetchChallenges();
      return { data };
    } catch (error: any) {
      return { error: error.message };
    }
  };

  const joinChallenge = async (challengeId: string) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { error } = await supabase
        .from('challenge_participants')
        .insert({
          challenge_id: challengeId,
          user_id: user.id,
        });

      if (error) throw error;

      fetchChallenges();
      return { success: true };
    } catch (error: any) {
      return { error: error.message };
    }
  };

  const updateProgress = async (challengeId: string) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      // Call the database function to calculate progress
      const { data, error } = await supabase.rpc('calculate_challenge_progress', {
        p_challenge_id: challengeId,
        p_user_id: user.id,
      });

      if (error) throw error;

      // Update the participant's progress
      const { error: updateError } = await supabase
        .from('challenge_participants')
        .update({ current_progress: data })
        .eq('challenge_id', challengeId)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      fetchChallenges();
      return { success: true };
    } catch (error: any) {
      return { error: error.message };
    }
  };

  const getLeaderboard = async (challengeId: string): Promise<ChallengeParticipant[]> => {
    try {
      const { data, error } = await supabase
        .from('challenge_leaderboard')
        .select('*')
        .eq('challenge_id', challengeId)
        .order('rank', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      return [];
    }
  };

  useEffect(() => {
    fetchChallenges();
  }, [user]);

  return {
    challenges,
    myChallenges,
    loading,
    createChallenge,
    joinChallenge,
    updateProgress,
    getLeaderboard,
    refetch: fetchChallenges,
  };
}