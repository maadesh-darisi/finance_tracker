import { motion } from 'framer-motion';
import { Target, Trophy, Star, Zap } from 'lucide-react';

interface GoalCardProps {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  color?: string;
  badges?: string[];
  delay?: number;
}

export default function GoalCard({
  name,
  targetAmount,
  currentAmount,
  deadline,
  color = '#8B5CF6',
  badges = [],
  delay = 0,
}: GoalCardProps) {
  const progress = Math.min((currentAmount / targetAmount) * 100, 100);
  const remaining = targetAmount - currentAmount;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass-card rounded-2xl p-5 border border-white/10"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${color}20` }}
          >
            <Target className="w-5 h-5" style={{ color }} />
          </div>
          <div>
            <h4 className="font-semibold text-foreground">{name}</h4>
            {deadline && (
              <p className="text-xs text-muted-foreground">
                Due: {new Date(deadline).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
        {progress >= 100 && (
          <div className="badge-gold flex items-center gap-1">
            <Trophy className="w-3 h-3" />
            <span>Complete!</span>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="progress-track">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ delay: delay + 0.2, duration: 0.8, ease: 'easeOut' }}
            style={{ background: `linear-gradient(90deg, ${color}, ${color}cc)` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          ₹{currentAmount.toLocaleString('en-IN')} of ₹{targetAmount.toLocaleString('en-IN')}
        </span>
        <span className="font-semibold text-foreground">{progress.toFixed(0)}%</span>
      </div>

      {remaining > 0 && (
        <p className="text-xs text-muted-foreground mt-2">
          ₹{remaining.toLocaleString('en-IN')} to go
        </p>
      )}

      {/* Badges */}
      {badges.length > 0 && (
        <div className="flex gap-2 mt-4">
          {badges.map((badge, i) => (
            <div
              key={i}
              className="w-6 h-6 rounded-full bg-gradient-gold flex items-center justify-center"
              title={badge}
            >
              {i === 0 && <Star className="w-3 h-3 text-warning-foreground" />}
              {i === 1 && <Zap className="w-3 h-3 text-warning-foreground" />}
              {i === 2 && <Trophy className="w-3 h-3 text-warning-foreground" />}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
