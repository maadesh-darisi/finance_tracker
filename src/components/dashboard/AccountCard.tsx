import { motion } from 'framer-motion';
import { Wallet, CreditCard, Landmark, PiggyBank } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AccountCardProps {
  id: string;
  name: string;
  type: 'bank' | 'credit_card' | 'wallet' | 'investment';
  balance: number;
  institution?: string;
  color?: string;
  delay?: number;
}

const iconMap = {
  bank: Landmark,
  credit_card: CreditCard,
  wallet: Wallet,
  investment: PiggyBank,
};

export default function AccountCard({
  name,
  type,
  balance,
  institution,
  color = '#10B981',
  delay = 0,
}: AccountCardProps) {
  const Icon = iconMap[type];
  const isNegative = balance < 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.3 }}
      className="relative group"
    >
      <div 
        className="absolute inset-0 rounded-2xl opacity-20 blur-xl transition-opacity group-hover:opacity-30"
        style={{ backgroundColor: color }}
      />
      <div className="relative glass-card rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all">
        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${color}20` }}
          >
            <Icon className="w-6 h-6" style={{ color }} />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-foreground truncate">{name}</h4>
            <p className="text-sm text-muted-foreground">{institution || type.replace('_', ' ')}</p>
          </div>
          <div className="text-right">
            <p className={cn(
              "font-display font-bold text-lg",
              isNegative ? "text-destructive" : "text-foreground"
            )}>
              {isNegative ? '-' : ''}₹{Math.abs(balance).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
