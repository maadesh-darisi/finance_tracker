import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Plus, Filter, Search, Users, Calendar } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import DatabaseSetupNotice from '@/components/setup/DatabaseSetupNotice';
import DatabaseMigration from '@/components/setup/DatabaseMigration';
import DatabaseTest from '@/components/setup/DatabaseTest';
import ChallengeCard from '@/components/challenges/ChallengeCard';
import CreateChallengeDialog from '@/components/challenges/CreateChallengeDialog';
import ChallengeDetailsDialog from '@/components/challenges/ChallengeDetailsDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useChallenges, Challenge } from '@/hooks/useChallenges';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Demo challenges for when database is empty
const demoChallenge: Challenge[] = [
  {
    id: 'demo-1',
    creator_id: 'demo',
    title: '30-Day No Dining Out Challenge',
    description: 'Save money by cooking at home for 30 days straight. Track your progress and compete with friends!',
    type: 'no_spend',
    category: 'food',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    is_public: true,
    max_participants: 50,
    entry_fee: 0,
    prize_pool: 0,
    rules: { category: 'food', subcategories: ['dining', 'takeout'] },
    metadata: { difficulty: 'medium' },
    status: 'active',
    participant_count: 23,
  },
  {
    id: 'demo-2',
    creator_id: 'demo',
    title: 'Save ₹10,000 in 3 Months',
    description: 'Build your emergency fund by saving ₹10,000 over the next 3 months. Small steps, big results!',
    type: 'savings_goal',
    target_amount: 10000,
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    is_public: true,
    max_participants: 100,
    entry_fee: 100,
    prize_pool: 5000,
    rules: { target: 10000, duration: 90 },
    metadata: { difficulty: 'easy' },
    status: 'active',
    participant_count: 67,
  },
  {
    id: 'demo-3',
    creator_id: 'demo',
    title: 'Monthly Shopping Budget: ₹5,000',
    description: 'Keep your shopping expenses under ₹5,000 this month. Includes clothes, electronics, and non-essentials.',
    type: 'spending_limit',
    target_amount: 5000,
    category: 'shopping',
    start_date: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end_date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0],
    is_public: true,
    max_participants: 30,
    entry_fee: 200,
    prize_pool: 3000,
    rules: { category: 'shopping', limit: 5000 },
    metadata: { difficulty: 'hard' },
    status: 'active',
    participant_count: 18,
  },
  {
    id: 'demo-4',
    creator_id: 'demo',
    title: 'Investment Club: SIP Challenge',
    description: 'Start your investment journey! Commit to investing ₹2,000 monthly in SIPs for 6 months.',
    type: 'investment_club',
    target_amount: 12000,
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    is_public: true,
    max_participants: 25,
    entry_fee: 500,
    prize_pool: 10000,
    rules: { monthly_amount: 2000, duration: 6 },
    metadata: { difficulty: 'medium' },
    status: 'active',
    participant_count: 12,
  },
];

export default function Challenges() {
  const { challenges, myChallenges, loading, createChallenge, joinChallenge } = useChallenges();
  const [dbSetupRequired, setDbSetupRequired] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [joinedDemoChallenges, setJoinedDemoChallenges] = useState<Set<string>>(new Set());
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);

  // Check if database tables exist
  useEffect(() => {
    const checkDatabase = async () => {
      try {
        // Try to query the challenges table with a simple count
        const { data, error, count } = await supabase
          .from('challenges')
          .select('*', { count: 'exact', head: true });
        
        if (error) {
          console.error('Database check error:', error);
          // Check for specific error codes that indicate missing tables
          if (error.code === 'PGRST116' || 
              error.message?.includes('does not exist') || 
              error.message?.includes('schema cache') ||
              error.message?.includes('relation')) {
            setDbSetupRequired(true);
          } else {
            // Other errors (like RLS) mean table exists but we can't access it
            // This is actually good - means tables exist
            setDbSetupRequired(false);
          }
        } else {
          // Query succeeded, database is set up
          console.log('Database check successful, tables exist');
          setDbSetupRequired(false);
        }
      } catch (error: any) {
        console.error('Database check exception:', error);
        setDbSetupRequired(true);
      }
    };
    
    checkDatabase();
  }, []);

  // Use demo challenges if database is not set up or no challenges exist
  const displayChallenges = dbSetupRequired || challenges.length === 0 ? demoChallenge : challenges;
  const displayMyChallenges = dbSetupRequired ? [] : myChallenges;

  // Filter challenges
  const filteredChallenges = displayChallenges.filter(challenge => {
    const matchesSearch = challenge.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         challenge.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || challenge.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleJoinChallenge = async (challengeId: string) => {
    // Check if this is a demo challenge
    if (challengeId.startsWith('demo-')) {
      setJoinedDemoChallenges(prev => new Set([...prev, challengeId]));
      toast.success('Demo challenge joined! 🎉 Set up the database to join real challenges.');
      return;
    }

    if (dbSetupRequired) {
      toast.error('Database setup required to join challenges');
      return;
    }

    const result = await joinChallenge(challengeId);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Successfully joined the challenge! 🎉');
    }
  };

  const handleCreateChallenge = async (challengeData: Partial<Challenge>) => {
    if (dbSetupRequired) {
      toast.error('Database setup required to create challenges. Please run the database migration first.');
      return;
    }

    const result = await createChallenge(challengeData);
    
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Challenge created successfully! 🚀');
      setIsCreateDialogOpen(false);
    }
  };

  const handleViewDetails = (challengeId: string) => {
    const challenge = displayChallenges.find(c => c.id === challengeId);
    if (challenge) {
      // Add demo participation state if it's a joined demo challenge
      const isDemoJoined = joinedDemoChallenges.has(challengeId);
      const challengeWithDemoState = isDemoJoined ? {
        ...challenge,
        user_participation: {
          current_progress: Math.floor(Math.random() * (challenge.target_amount || 100)),
          status: 'active' as const,
          rank: Math.floor(Math.random() * 10) + 1,
        }
      } : challenge;
      
      setSelectedChallenge(challengeWithDemoState);
      setIsDetailsDialogOpen(true);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </MainLayout>
    );
  }

  const activeChallenges = filteredChallenges.filter(c => c.status === 'active');
  const completedChallenges = filteredChallenges.filter(c => c.status === 'completed');

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6"
      >
        {/* Database Setup Banner */}
        {dbSetupRequired && (
          <div className="mb-6 space-y-4">
            <DatabaseMigration onForceEnable={() => setDbSetupRequired(false)} />
            <DatabaseTest />
          </div>
        )}
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center glow-primary">
              <Trophy className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold">Financial Challenges</h1>
              <p className="text-muted-foreground">
                Join challenges, compete with friends, and achieve your financial goals
              </p>
            </div>
          </div>
          
          {!dbSetupRequired ? (
            <CreateChallengeDialog
              open={isCreateDialogOpen}
              onOpenChange={setIsCreateDialogOpen}
              onCreateChallenge={handleCreateChallenge}
            >
              <Button className="bg-gradient-primary">
                <Plus className="w-4 h-4 mr-2" />
                Create Challenge
              </Button>
            </CreateChallengeDialog>
          ) : (
            <Button 
              className="bg-gradient-primary opacity-50 cursor-not-allowed" 
              disabled
              title="Database setup required"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Challenge
            </Button>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Challenges</p>
                <p className="text-2xl font-bold">{activeChallenges.length}</p>
              </div>
            </div>
          </Card>
          
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                <Users className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">My Challenges</p>
                <p className="text-2xl font-bold">{displayMyChallenges.length}</p>
              </div>
            </div>
          </Card>
          
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{completedChallenges.length}</p>
              </div>
            </div>
          </Card>
          
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Participants</p>
                <p className="text-2xl font-bold">
                  {filteredChallenges.reduce((sum, c) => sum + (c.participant_count || 0), 0)}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search challenges..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="no_spend">No Spend</SelectItem>
              <SelectItem value="savings_goal">Savings Goal</SelectItem>
              <SelectItem value="spending_limit">Spending Limit</SelectItem>
              <SelectItem value="investment_club">Investment Club</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-muted/50">
            <TabsTrigger value="browse">Browse Challenges</TabsTrigger>
            <TabsTrigger value="my-challenges">My Challenges</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredChallenges.map((challenge, index) => {
                // Add demo participation for joined demo challenges
                const isDemoJoined = joinedDemoChallenges.has(challenge.id);
                const challengeWithDemoState = isDemoJoined ? {
                  ...challenge,
                  user_participation: {
                    current_progress: Math.floor(Math.random() * (challenge.target_amount || 100)),
                    status: 'active',
                    rank: Math.floor(Math.random() * 10) + 1,
                  }
                } : challenge;

                return (
                  <ChallengeCard
                    key={challenge.id}
                    {...challengeWithDemoState}
                    onJoin={handleJoinChallenge}
                    onViewDetails={handleViewDetails}
                    delay={index * 0.1}
                  />
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="my-challenges" className="space-y-6">
            {displayMyChallenges.length === 0 ? (
              <Card className="glass-card border-white/10 p-12 text-center">
                <Trophy className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="font-display font-semibold text-lg mb-2">No Challenges Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first challenge or join existing ones to get started!
                </p>
                <Button 
                  onClick={() => setIsCreateDialogOpen(true)} 
                  className="bg-gradient-primary"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Challenge
                </Button>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {displayMyChallenges.map((challenge, index) => (
                  <ChallengeCard
                    key={challenge.id}
                    {...challenge}
                    onViewDetails={handleViewDetails}
                    delay={index * 0.1}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Empty State */}
        {filteredChallenges.length === 0 && !dbSetupRequired && (
          <Card className="glass-card border-white/10 p-12 text-center">
            <Trophy className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="font-display font-semibold text-lg mb-2">No Challenges Found</h3>
            <p className="text-muted-foreground mb-4">
              No challenges match your current filters. Try adjusting your search or create a new challenge!
            </p>
            <Button 
              onClick={() => setIsCreateDialogOpen(true)} 
              className="bg-gradient-primary"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Challenge
            </Button>
          </Card>
        )}
      </motion.div>

      {/* Challenge Details Dialog */}
      <ChallengeDetailsDialog
        challenge={selectedChallenge}
        open={isDetailsDialogOpen}
        onOpenChange={setIsDetailsDialogOpen}
        onJoin={handleJoinChallenge}
      />
    </MainLayout>
  );
}