import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';

export interface Community {
  id: string;
  name: string;
  description?: string;
  creator_id: string;
  is_private: boolean;
  member_limit: number;
  avatar_url?: string;
  rules?: string;
  member_count?: number;
  user_role?: 'admin' | 'moderator' | 'member';
  created_at: string;
}

export interface CommunityMember {
  id: string;
  community_id: string;
  user_id: string;
  role: 'admin' | 'moderator' | 'member';
  joined_at: string;
  full_name?: string;
  avatar_url?: string;
}

export function useCommunities() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [myCommunities, setMyCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCommunities = async () => {
    if (!user) return;

    try {
      // Check if communities table exists
      const { error: tableError } = await supabase
        .from('communities')
        .select('id')
        .limit(1);
      
      if (tableError && tableError.message.includes('does not exist')) {
        console.log('Communities table not found - database setup required');
        setLoading(false);
        return;
      }

      // Fetch public communities and user's communities
      const { data: communitiesData, error } = await supabase
        .from('communities')
        .select(`
          *,
          community_members!inner(count),
          community_members!left(role)
        `)
        .or(`is_private.eq.false,creator_id.eq.${user.id}`)
        .eq('community_members.user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Separate public communities and user's communities
      const publicCommunities = communitiesData?.filter(c => !c.is_private || c.creator_id !== user.id) || [];
      const userCommunities = communitiesData?.filter(c => c.creator_id === user.id || c.community_members?.some((m: any) => m.user_id === user.id)) || [];

      setCommunities(publicCommunities);
      setMyCommunities(userCommunities);
    } catch (error) {
      console.error('Error fetching communities:', error);
    } finally {
      setLoading(false);
    }
  };

  const createCommunity = async (communityData: Partial<Community>) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { data, error } = await supabase
        .from('communities')
        .insert({
          ...communityData,
          creator_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      // Auto-add creator as admin
      await joinCommunity(data.id, 'admin');
      
      fetchCommunities();
      return { data };
    } catch (error: any) {
      return { error: error.message };
    }
  };

  const joinCommunity = async (communityId: string, role: 'admin' | 'moderator' | 'member' = 'member') => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { error } = await supabase
        .from('community_members')
        .insert({
          community_id: communityId,
          user_id: user.id,
          role,
        });

      if (error) throw error;

      fetchCommunities();
      return { success: true };
    } catch (error: any) {
      return { error: error.message };
    }
  };

  const leaveCommunity = async (communityId: string) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { error } = await supabase
        .from('community_members')
        .delete()
        .eq('community_id', communityId)
        .eq('user_id', user.id);

      if (error) throw error;

      fetchCommunities();
      return { success: true };
    } catch (error: any) {
      return { error: error.message };
    }
  };

  const getCommunityMembers = async (communityId: string): Promise<CommunityMember[]> => {
    try {
      const { data, error } = await supabase
        .from('community_members')
        .select(`
          *,
          profiles!inner(full_name, avatar_url)
        `)
        .eq('community_id', communityId)
        .order('joined_at', { ascending: true });

      if (error) throw error;
      
      return data?.map(member => ({
        ...member,
        full_name: member.profiles?.full_name,
        avatar_url: member.profiles?.avatar_url,
      })) || [];
    } catch (error) {
      console.error('Error fetching community members:', error);
      return [];
    }
  };

  useEffect(() => {
    fetchCommunities();
  }, [user]);

  return {
    communities,
    myCommunities,
    loading,
    createCommunity,
    joinCommunity,
    leaveCommunity,
    getCommunityMembers,
    refetch: fetchCommunities,
  };
}