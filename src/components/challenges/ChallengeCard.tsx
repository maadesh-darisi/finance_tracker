import { motion } from 'framer-motion';
import { Calendar, Users, Trophy, Target, TrendingDown, Wallet, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Challenge } from '@/hooks/useChallenges';

interface ChallengeCardProps extends Challenge {
  onJoin?: (id: string) => void;
  onViewDetails?: (id: string) => void;
  delay?: number;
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

export default function ChallengeCard({
  id,
  title,
  description,
  type,
  target_amount,
  category,
  start_date,
  end_date,
  participant_count = 0,
  max_participants,
  entry_fee,
  prize_pool,
  status,
  user_participation,
  onJoin,
  onViewDetails,
  delay = 0,
}: ChallengeCardProps) {
  const Icon = challengeIcons[type];
  const isJoined = !!user_participation;
  const progress = user_participation ? (user_participation.current_progress / (target_amount || 1)) * 100 : 0;
  const daysLeft = Math.ceil((new Date(end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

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
    if (!user_participation) return '';
    
    switch (type) {
      case 'no_spend':
        return `${user_participation.current_progress} days without spending`;
      case 'savings_goal':
        return `₹${user_participation.current_progress.toLocaleString('en-IN')} saved`;
      case 'spending_limit':
        return `₹${user_participation.current_progress.toLocaleString('en-IN')} remaining`;
      case 'investment_club':
        return `₹${user_participation.current_progress.toLocaleString('en-IN')} invested`;
      default:
        return `${user_participation.current_progress}`;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card rounded-2xl p-6 border border-white/10 hover:border-primary/30 transition-all group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${challengeColors[type]}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-lg">{title}</h3>
            <Badge variant="secondary" className="text-xs">
              {getTypeLabel(type)}
            </Badge>
          </div>
        </div>
        {status === 'active' && (
          <Badge variant={daysLeft > 7 ? 'default' : 'destructive'}>
            {daysLeft > 0 ? `${daysLeft} days left` : 'Ended'}
          </Badge>
        )}
      </div>

      {description && (
        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{description}</p>
      )}

      <div className="space-y-3 mb-4">
        {target_amount && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Target:</span>
            <span className="font-medium">₹{target_amount.toLocaleString('en-IN')}</span>
          </div>
        )}
        
        {category && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Category:</span>
            <Badge variant="outline" className="capitalize">{category}</Badge>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground flex items-center gap-1">
            <Users className="w-4 h-4" />
            Participants:
          </span>
          <span className="font-medium">{participant_count}/{max_participants}</span>
        </div>

        {entry_fee > 0 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Entry Fee:</span>
            <span className="font-medium">₹{entry_fee.toLocaleString('en-IN')}</span>
          </div>
        )}

        {prize_pool > 0 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1">
              <Trophy className="w-4 h-4" />
              Prize Pool:
            </span>
            <span className="font-medium text-yellow-400">₹{prize_pool.toLocaleString('en-IN')}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            Duration:
          </span>
          <span className="font-medium">
            {new Date(start_date).toLocaleDateString()} - {new Date(end_date).toLocaleDateString()}
          </span>
        </div>
      </div>

      {isJoined && user_participation && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Your Progress:</span>
            <span className="font-medium">{getProgressLabel()}</span>
          </div>
          <Progress value={Math.min(100, progress)} className="h-2" />
          {user_participation.rank && (
            <div className="flex items-center justify-between text-xs mt-2">
              <span className="text-muted-foreground">Rank:</span>
              <Badge variant="outline">#{user_participation.rank}</Badge>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2">
        {!isJoined && status === 'active' && participant_count < max_participants && (
          <Button
            onClick={() => onJoin?.(id)}
            className="flex-1 bg-gradient-primary hover:opacity-90"
            size="sm"
          >
            Join Challenge
          </Button>
        )}
        <Button
          onClick={() => onViewDetails?.(id)}
          variant="outline"
          className={isJoined ? 'flex-1' : ''}
          size="sm"
        >
          View Details
        </Button>
      </div>
    </motion.div>
  );
}