-- Financial Challenges & Communities Database Setup
-- Run this SQL in your Supabase SQL Editor

-- Add new enum types for challenges and predictions
DO $$ BEGIN
    CREATE TYPE public.challenge_type AS ENUM ('no_spend', 'savings_goal', 'spending_limit', 'investment_club');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.challenge_status AS ENUM ('active', 'completed', 'failed', 'paused');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.prediction_type AS ENUM ('monthly_expense', 'category_spending', 'seasonal_trend', 'cash_flow');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Financial challenges table
CREATE TABLE IF NOT EXISTS public.challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  type challenge_type NOT NULL,
  target_amount DECIMAL(15, 2),
  category transaction_category,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_public BOOLEAN DEFAULT false,
  max_participants INTEGER DEFAULT 10,
  entry_fee DECIMAL(15, 2) DEFAULT 0,
  prize_pool DECIMAL(15, 2) DEFAULT 0,
  rules JSONB DEFAULT '{}'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  status challenge_status DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Challenge participants table
CREATE TABLE IF NOT EXISTS public.challenge_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID REFERENCES public.challenges(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  current_progress DECIMAL(15, 2) DEFAULT 0,
  status challenge_status DEFAULT 'active',
  completion_date TIMESTAMP WITH TIME ZONE,
  rank INTEGER,
  UNIQUE(challenge_id, user_id)
);

-- Community groups table
CREATE TABLE IF NOT EXISTS public.communities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  creator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  is_private BOOLEAN DEFAULT false,
  member_limit INTEGER DEFAULT 50,
  avatar_url TEXT,
  rules TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Community members table
CREATE TABLE IF NOT EXISTS public.community_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('admin', 'moderator', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE(community_id, user_id)
);

-- Expense predictions table
CREATE TABLE IF NOT EXISTS public.expense_predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type prediction_type NOT NULL,
  category transaction_category,
  predicted_amount DECIMAL(15, 2) NOT NULL,
  confidence_score DECIMAL(3, 2) DEFAULT 0.5, -- 0.0 to 1.0
  prediction_date DATE NOT NULL,
  target_month INTEGER, -- 1-12 for monthly predictions
  target_year INTEGER,
  factors JSONB DEFAULT '{}'::jsonb, -- ML factors used
  actual_amount DECIMAL(15, 2), -- filled after the period
  accuracy_score DECIMAL(3, 2), -- calculated after actual vs predicted
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Challenge leaderboard view
CREATE OR REPLACE VIEW public.challenge_leaderboard AS
SELECT 
  cp.challenge_id,
  cp.user_id,
  p.full_name,
  p.avatar_url,
  cp.current_progress,
  cp.status,
  cp.completion_date,
  ROW_NUMBER() OVER (PARTITION BY cp.challenge_id ORDER BY cp.current_progress DESC, cp.completion_date ASC) as rank
FROM public.challenge_participants cp
JOIN public.profiles p ON cp.user_id = p.user_id
WHERE cp.status IN ('active', 'completed');

-- Enable RLS
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_predictions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for challenges
DROP POLICY IF EXISTS "Users can view public challenges or own challenges" ON public.challenges;
CREATE POLICY "Users can view public challenges or own challenges" ON public.challenges 
  FOR SELECT USING (is_public = true OR creator_id = auth.uid());

DROP POLICY IF EXISTS "Users can create challenges" ON public.challenges;
CREATE POLICY "Users can create challenges" ON public.challenges 
  FOR INSERT WITH CHECK (creator_id = auth.uid());

DROP POLICY IF EXISTS "Challenge creators can update their challenges" ON public.challenges;
CREATE POLICY "Challenge creators can update their challenges" ON public.challenges 
  FOR UPDATE USING (creator_id = auth.uid());

-- RLS Policies for challenge participants
DROP POLICY IF EXISTS "Users can view challenge participants" ON public.challenge_participants;
CREATE POLICY "Users can view challenge participants" ON public.challenge_participants 
  FOR SELECT USING (
    user_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM public.challenges c WHERE c.id = challenge_id AND (c.is_public = true OR c.creator_id = auth.uid()))
  );

DROP POLICY IF EXISTS "Users can join challenges" ON public.challenge_participants;
CREATE POLICY "Users can join challenges" ON public.challenge_participants 
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own participation" ON public.challenge_participants;
CREATE POLICY "Users can update own participation" ON public.challenge_participants 
  FOR UPDATE USING (user_id = auth.uid());

-- RLS Policies for communities
DROP POLICY IF EXISTS "Users can view public communities or joined communities" ON public.communities;
CREATE POLICY "Users can view public communities or joined communities" ON public.communities 
  FOR SELECT USING (
    is_private = false OR 
    creator_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM public.community_members cm WHERE cm.community_id = id AND cm.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Users can create communities" ON public.communities;
CREATE POLICY "Users can create communities" ON public.communities 
  FOR INSERT WITH CHECK (creator_id = auth.uid());

DROP POLICY IF EXISTS "Community creators can update their communities" ON public.communities;
CREATE POLICY "Community creators can update their communities" ON public.communities 
  FOR UPDATE USING (creator_id = auth.uid());

-- RLS Policies for community members
DROP POLICY IF EXISTS "Users can view community members" ON public.community_members;
CREATE POLICY "Users can view community members" ON public.community_members 
  FOR SELECT USING (
    user_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM public.communities c WHERE c.id = community_id AND (c.is_private = false OR c.creator_id = auth.uid()))
  );

DROP POLICY IF EXISTS "Users can join communities" ON public.community_members;
CREATE POLICY "Users can join communities" ON public.community_members 
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- RLS Policies for expense predictions
DROP POLICY IF EXISTS "Users can view own predictions" ON public.expense_predictions;
CREATE POLICY "Users can view own predictions" ON public.expense_predictions 
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "System can insert predictions" ON public.expense_predictions;
CREATE POLICY "System can insert predictions" ON public.expense_predictions 
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "System can update predictions" ON public.expense_predictions;
CREATE POLICY "System can update predictions" ON public.expense_predictions 
  FOR UPDATE USING (user_id = auth.uid());

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_challenges_updated_at ON public.challenges;
CREATE TRIGGER update_challenges_updated_at BEFORE UPDATE ON public.challenges 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_communities_updated_at ON public.communities;
CREATE TRIGGER update_communities_updated_at BEFORE UPDATE ON public.communities 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to calculate challenge progress
CREATE OR REPLACE FUNCTION public.calculate_challenge_progress(
  p_challenge_id UUID,
  p_user_id UUID
) RETURNS DECIMAL(15, 2) AS $$
DECLARE
  challenge_record RECORD;
  progress DECIMAL(15, 2) := 0;
BEGIN
  -- Get challenge details
  SELECT * INTO challenge_record FROM public.challenges WHERE id = p_challenge_id;
  
  IF challenge_record.type = 'no_spend' THEN
    -- For no-spend challenges, progress is days without spending in category
    SELECT COALESCE(
      (challenge_record.end_date - challenge_record.start_date + 1) - 
      COUNT(DISTINCT transaction_date), 0
    ) INTO progress
    FROM public.transactions 
    WHERE user_id = p_user_id 
      AND transaction_date BETWEEN challenge_record.start_date AND challenge_record.end_date
      AND category = challenge_record.category
      AND amount > 0;
      
  ELSIF challenge_record.type = 'savings_goal' THEN
    -- For savings goals, progress is amount saved
    SELECT COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0) INTO progress
    FROM public.transactions 
    WHERE user_id = p_user_id 
      AND transaction_date BETWEEN challenge_record.start_date AND challenge_record.end_date
      AND category = 'income';
      
  ELSIF challenge_record.type = 'spending_limit' THEN
    -- For spending limits, progress is remaining budget
    SELECT COALESCE(challenge_record.target_amount - SUM(ABS(amount)), challenge_record.target_amount) INTO progress
    FROM public.transactions 
    WHERE user_id = p_user_id 
      AND transaction_date BETWEEN challenge_record.start_date AND challenge_record.end_date
      AND category = challenge_record.category
      AND amount < 0;
  END IF;
  
  RETURN GREATEST(progress, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.challenges TO anon, authenticated;
GRANT ALL ON public.challenge_participants TO anon, authenticated;
GRANT ALL ON public.communities TO anon, authenticated;
GRANT ALL ON public.community_members TO anon, authenticated;
GRANT ALL ON public.expense_predictions TO anon, authenticated;
GRANT SELECT ON public.challenge_leaderboard TO anon, authenticated;