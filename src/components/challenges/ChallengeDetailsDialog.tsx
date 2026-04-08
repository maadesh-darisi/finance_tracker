import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Users, 
  Trophy, 
  Target, 
  TrendingDown, 
  Wallet, 
  DollarSign,
  Clock,
  Award,
  CheckCircle,
  XCircle,
  Info
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Challenge } from '@/hooks/useChallenges';

interface ChallengeDetailsDialogProps {
  challenge: Challenge | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onJoin?: (id: string) => void;
}

const challengeIcons = {
  no_spend: TrendingDown,
  savings_goal: Wallet,
  spending_limit: Target,
  investment_club: DollarSign,
};

const challengeColors = {
  no_spend: 'bg-red-500/20 text-red-400',
  savings_goal: 'bg-green-500/20 text-green-400',
  spending_limit: 'bg-yellow-500/20 text-yellow-400',
  investment_club: 'bg-blue-500/20 text-blue-400',
};

export default function ChallengeDetailsDialog({
  challenge,
  open,
  onOpenChange,
  onJoin,
}: ChallengeDetailsDialogProps) {
  if (!challenge) return null;

  const Icon = challengeIcons[challenge.type];
  const isJoined = !!challenge.user_participation;
  const progress = challenge.user_participation 
    ? (challenge.user_participation.current_progress / (challenge.target_amount || 1)) * 100 
    : 0;
  const daysLeft = Math.ceil((new Date(challenge.end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  const totalDays = Math.ceil((new Date(challenge.end_date).getTime() - new Date(challenge.start_date).getTime()) / (1000 * 60 * 60 * 24));
  const daysPassed = totalDays - daysLeft;

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'no_spend': return 'No Spend Challenge';
      case 'savings_goal': return 'Savings Goal';
      case 'spending_limit': return 'Spending Limit';
      case 'investment_club': return 'Investment Club';
      default: return type;
    }
  };

  const getProgressLabel = () => {
    if (!challenge.user_participation) return '';
    
    switch (challenge.type) {
      case 'no_spend':
        return `${challenge.user_participation.current_progress} days without spending`;
      case 'savings_goal':
        return `₹${challenge.user_participation.current_progress.toLocaleString('en-IN')} saved`;
      case 'spending_limit':
        return `₹${challenge.user_participation.current_progress.toLocaleString('en-IN')} remaining`;
      case 'investment_club':
        return `₹${challenge.user_participation.current_progress.toLocaleString('en-IN')} invested`;
      default:
        return `${challenge.user_participation.current_progress}`;
    }
  };

  const getRules = () => {
    if (!challenge.rules) return [];
    
    const rules = [];
    
    switch (challenge.type) {
      case 'no_spend':
        rules.push(`Avoid spending in the "${challenge.category}" category`);
        if (challenge.rules.subcategories) {
          rules.push(`Specifically avoid: ${challenge.rules.subcategories.join(', ')}`);
        }
        break;
      case 'savings_goal':
        rules.push(`Save ₹${challenge.target_amount?.toLocaleString('en-IN')} by the end date`);
        rules.push(`Track your progress daily`);
        break;
      case 'spending_limit':
        rules.push(`Keep spending under ₹${challenge.target_amount?.toLocaleString('en-IN')}`);
        if (challenge.category) {
          rules.push(`Applies to "${challenge.category}" category only`);
        }
        break;
      case 'investment_club':
        if (challenge.rules.monthly_amount) {
          rules.push(`Invest ₹${challenge.rules.monthly_amount.toLocaleString('en-IN')} monthly`);
        }
        rules.push(`Total target: ₹${challenge.target_amount?.toLocaleString('en-IN')}`);
        break;
    }
    
    return rules;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-white/10 max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${challengeColors[challenge.type]}`}>
              <Icon className="w-8 h-8" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-display">{challenge.title}</DialogTitle>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="secondary">{getTypeLabel(challenge.type)}</Badge>
                <Badge variant={challenge.status === 'active' ? 'default' : 'secondary'}>
                  {challenge.status}
                </Badge>
                {daysLeft > 0 && (
                  <Badge variant={daysLeft > 7 ? 'default' : 'destructive'}>
                    {daysLeft} days left
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="mt-6">
          <TabsList className="grid w-full grid-cols-4 bg-muted/50">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
            <TabsTrigger value="rules">Rules</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="glass-card border-white/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="w-5 h-5" />
                    Challenge Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {challenge.description && (
                    <div>
                      <h4 className="font-medium mb-2">Description</h4>
                      <p className="text-muted-foreground text-sm">{challenge.description}</p>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Start Date:</span>
                      <p className="font-medium">{new Date(challenge.start_date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">End Date:</span>
                      <p className="font-medium">{new Date(challenge.end_date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Duration:</span>
                      <p className="font-medium">{totalDays} days</p>
                    </div>
                    {challenge.category && (
                      <div>
                        <span className="text-muted-foreground">Category:</span>
                        <p className="font-medium capitalize">{challenge.category}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-white/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Participation
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Participants:</span>
                    <span className="font-medium">{challenge.participant_count}/{challenge.max_participants}</span>
                  </div>
                  
                  <Progress 
                    value={(challenge.participant_count / challenge.max_participants) * 100} 
                    className="h-2" 
                  />
                  
                  {challenge.entry_fee > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Entry Fee:</span>
                      <span className="font-medium">₹{challenge.entry_fee.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  
                  {challenge.prize_pool > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Trophy className="w-4 h-4" />
                        Prize Pool:
                      </span>
                      <span className="font-medium text-yellow-400">₹{challenge.prize_pool.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {!isJoined && challenge.status === 'active' && challenge.participant_count < challenge.max_participants && (
              <div className="flex justify-center">
                <Button
                  onClick={() => onJoin?.(challenge.id)}
                  className="bg-gradient-primary hover:opacity-90 px-8"
                  size="lg"
                >
                  Join This Challenge
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="progress" className="space-y-6 mt-6">
            {isJoined && challenge.user_participation ? (
              <div className="space-y-6">
                <Card className="glass-card border-white/10">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5" />
                      Your Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Current Progress:</span>
                      <span className="font-medium">{getProgressLabel()}</span>
                    </div>
                    
                    <Progress value={Math.min(100, progress)} className="h-3" />
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Days Completed:</span>
                        <p className="font-medium">{daysPassed}/{totalDays}</p>
                      </div>
                      {challenge.user_participation.rank && (
                        <div>
                          <span className="text-muted-foreground">Current Rank:</span>
                          <p className="font-medium">#{challenge.user_participation.rank}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card className="glass-card border-white/10 p-12 text-center">
                <Target className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="font-display font-semibold text-lg mb-2">Join to Track Progress</h3>
                <p className="text-muted-foreground mb-4">
                  Join this challenge to track your progress and compete with others!
                </p>
                {challenge.status === 'active' && challenge.participant_count < challenge.max_participants && (
                  <Button
                    onClick={() => onJoin?.(challenge.id)}
                    className="bg-gradient-primary hover:opacity-90"
                  >
                    Join Challenge
                  </Button>
                )}
              </Card>
            )}
          </TabsContent>

          <TabsContent value="rules" className="space-y-6 mt-6">
            <Card className="glass-card border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Challenge Rules
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getRules().map((rule, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-medium text-primary">{index + 1}</span>
                      </div>
                      <p className="text-sm">{rule}</p>
                    </div>
                  ))}
                </div>
                
                {challenge.metadata?.difficulty && (
                  <div className="mt-6 pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Difficulty Level:</span>
                      <Badge 
                        variant={
                          challenge.metadata.difficulty === 'easy' ? 'default' :
                          challenge.metadata.difficulty === 'medium' ? 'secondary' : 'destructive'
                        }
                        className="capitalize"
                      >
                        {challenge.metadata.difficulty}
                      </Badge>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leaderboard" className="space-y-6 mt-6">
            <Card className="glass-card border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Leaderboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Trophy className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                  <h3 className="font-display font-semibold text-lg mb-2">Leaderboard Coming Soon</h3>
                  <p className="text-muted-foreground">
                    The leaderboard will show participant rankings and progress once the challenge is active.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}