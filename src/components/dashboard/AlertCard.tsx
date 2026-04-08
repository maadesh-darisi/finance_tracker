import { motion } from 'framer-motion';
import { AlertTriangle, Bell, TrendingUp, Shield, Target, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';

type AlertType = 'low_balance' | 'bill_due' | 'overspending' | 'fraud_detected' | 'goal_milestone' | 'investment_update';

interface AlertCardProps {
  id: string;
  type: AlertType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  delay?: number;
  onMarkRead?: () => void;
}

const iconMap = {
  low_balance: AlertTriangle,
  bill_due: Bell,
  overspending: DollarSign,
  fraud_detected: Shield,
  goal_milestone: Target,
  investment_update: TrendingUp,
};

const colorMap = {
  low_balance: 'text-warning',
  bill_due: 'text-primary',
  overspending: 'text-destructive',
  fraud_detected: 'text-destructive',
  goal_milestone: 'text-success',
  investment_update: 'text-accent',
};

const bgMap = {
  low_balance: 'bg-warning/10',
  bill_due: 'bg-primary/10',
  overspending: 'bg-destructive/10',
  fraud_detected: 'bg-destructive/10',
  goal_milestone: 'bg-success/10',
  investment_update: 'bg-accent/10',
};

export default function AlertCard({
  type,
  title,
  message,
  isRead,
  createdAt,
  delay = 0,
  onMarkRead,
}: AlertCardProps) {
  const Icon = iconMap[type];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      onClick={onMarkRead}
      className={cn(
        "glass-card rounded-xl p-4 border transition-all cursor-pointer",
        isRead ? "border-white/5 opacity-60" : "border-white/10 hover:border-primary/30"
      )}
    >
      <div className="flex gap-3">
        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0", bgMap[type])}>
          <Icon className={cn("w-5 h-5", colorMap[type])} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-foreground text-sm">{title}</h4>
            {!isRead && (
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse flex-shrink-0" />
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{message}</p>
          <p className="text-xs text-muted-foreground/60 mt-2">
            {new Date(createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
