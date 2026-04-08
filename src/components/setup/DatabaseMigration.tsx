import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Database, CheckCircle, AlertCircle, ExternalLink, Copy, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface DatabaseMigrationProps {
  onForceEnable?: () => void;
}

export default function DatabaseMigration({ onForceEnable }: DatabaseMigrationProps) {
  const [copied, setCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const migrationSQL = `-- Add new enum types for challenges and predictions
CREATE TYPE public.challenge_type AS ENUM ('no_spend', 'savings_goal', 'spending_limit', 'investment_club');
CREATE TYPE public.challenge_status AS ENUM ('active', 'completed', 'failed', 'paused');
CREATE TYPE public.prediction_type AS ENUM ('monthly_expense', 'category_spending', 'seasonal_trend', 'cash_flow');

-- Financial challenges table
CREATE TABLE public.challenges (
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
CREATE TABLE public.challenge_participants (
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

-- Enable RLS
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_participants ENABLE ROW LEVEL SECURITY;

-- RLS Policies for challenges
CREATE POLICY "Users can view public challenges or own challenges" ON public.challenges 
  FOR SELECT USING (is_public = true OR creator_id = auth.uid());
CREATE POLICY "Users can create challenges" ON public.challenges 
  FOR INSERT WITH CHECK (creator_id = auth.uid());
CREATE POLICY "Challenge creators can update their challenges" ON public.challenges 
  FOR UPDATE USING (creator_id = auth.uid());

-- RLS Policies for challenge participants
CREATE POLICY "Users can view challenge participants" ON public.challenge_participants 
  FOR SELECT USING (
    user_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM public.challenges c WHERE c.id = challenge_id AND (c.is_public = true OR c.creator_id = auth.uid()))
  );
CREATE POLICY "Users can join challenges" ON public.challenge_participants 
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own participation" ON public.challenge_participants 
  FOR UPDATE USING (user_id = auth.uid());`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(migrationSQL);
      setCopied(true);
      toast.success('SQL copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  return (
    <Alert className="border-yellow-500/20 bg-yellow-500/10">
      <AlertCircle className="h-4 w-4 text-yellow-400" />
      <AlertDescription className="text-yellow-300">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <strong>Database Setup Required:</strong> Challenge creation is disabled until you run the database migration.
          </div>
          <div className="flex items-center gap-2 ml-4">
            <Button
              onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
              size="sm"
              variant="outline"
              className="gap-1 text-xs h-7"
            >
              <ExternalLink className="w-3 h-3" />
              Supabase
            </Button>
            <Button
              onClick={() => window.location.reload()}
              size="sm"
              variant="outline"
              className="gap-1 text-xs h-7"
            >
              Refresh
            </Button>
            <Button
              onClick={() => {
                if (onForceEnable) {
                  onForceEnable();
                  toast.success('Database setup bypassed - challenge creation enabled!');
                }
              }}
              size="sm"
              variant="outline"
              className="gap-1 text-xs h-7 bg-green-500/20 text-green-400 border-green-500/30"
            >
              Force Enable
            </Button>
            <Collapsible open={isOpen} onOpenChange={setIsOpen}>
              <CollapsibleTrigger asChild>
                <Button size="sm" variant="outline" className="gap-1 text-xs h-7">
                  {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  {isOpen ? 'Hide' : 'Show'} SQL
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3">
                <Card className="glass-card border-white/10">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center justify-between">
                      Migration SQL
                      <Button
                        onClick={copyToClipboard}
                        variant="outline"
                        size="sm"
                        className="gap-2 text-xs h-7"
                      >
                        {copied ? (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Copy
                          </>
                        )}
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="bg-muted/50 rounded-lg p-3 max-h-48 overflow-y-auto">
                      <pre className="text-xs text-muted-foreground whitespace-pre-wrap">
                        {migrationSQL}
                      </pre>
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      <p><strong>Steps:</strong> 1. Copy SQL above → 2. Open Supabase Dashboard → 3. Go to SQL Editor → 4. Paste & Run → 5. Refresh page</p>
                    </div>
                  </CardContent>
                </Card>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      </AlertDescription>
    </Alert>
  );
}