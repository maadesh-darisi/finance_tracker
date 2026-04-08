import { motion } from 'framer-motion';
import { 
  Utensils, 
  Car, 
  ShoppingBag, 
  Zap, 
  Film, 
  Heart, 
  GraduationCap, 
  ArrowDownLeft, 
  TrendingUp, 
  ArrowLeftRight,
  MoreHorizontal,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useTransactions } from '@/hooks/useTransactions';
import { toast } from '@/hooks/use-toast';
import { useState } from 'react';

type Category = 'food' | 'transport' | 'shopping' | 'bills' | 'entertainment' | 'health' | 'education' | 'income' | 'investment' | 'transfer' | 'other';

interface TransactionItemProps {
  id: string;
  amount: number;
  category: Category;
  description?: string;
  merchant?: string;
  date: string;
  delay?: number;
  showDeleteButton?: boolean;
}

const iconMap: Record<Category, typeof Utensils> = {
  food: Utensils,
  transport: Car,
  shopping: ShoppingBag,
  bills: Zap,
  entertainment: Film,
  health: Heart,
  education: GraduationCap,
  income: ArrowDownLeft,
  investment: TrendingUp,
  transfer: ArrowLeftRight,
  other: MoreHorizontal,
};

const colorMap: Record<Category, string> = {
  food: '#F97316',
  transport: '#3B82F6',
  shopping: '#EC4899',
  bills: '#EAB308',
  entertainment: '#8B5CF6',
  health: '#EF4444',
  education: '#06B6D4',
  income: '#10B981',
  investment: '#6366F1',
  transfer: '#64748B',
  other: '#94A3B8',
};

export default function TransactionItem({
  id,
  amount,
  category,
  description,
  merchant,
  date,
  delay = 0,
  showDeleteButton = false,
}: TransactionItemProps) {
  const { deleteTransaction, refetch } = useTransactions();
  const [isDeleting, setIsDeleting] = useState(false);
  const Icon = iconMap[category];
  const color = colorMap[category];
  const isIncome = amount > 0;

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const result = await deleteTransaction(id);
      
      if (result.error) {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: "Transaction deleted successfully!",
        });
        refetch();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete transaction",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="group flex items-center gap-4 py-3 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 -mx-2 rounded-lg transition-colors"
    >
      <div 
        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}20` }}
      >
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-foreground truncate">
          {merchant || description || category}
        </p>
        <p className="text-sm text-muted-foreground">
          {new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </p>
      </div>
      <div className="text-right">
        <p className={cn(
          "font-semibold font-display",
          isIncome ? "text-success" : "text-foreground"
        )}>
          {isIncome ? '+' : '-'}₹{Math.abs(amount).toLocaleString('en-IN')}
        </p>
      </div>
      {showDeleteButton && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              disabled={isDeleting}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-background border-white/10">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Transaction</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this transaction? This action cannot be undone.
                <br />
                <span className="font-medium text-foreground mt-2 block">
                  {merchant || description || category} - {isIncome ? '+' : '-'}₹{Math.abs(amount).toLocaleString('en-IN')}
                </span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="bg-background/50 border-white/20">Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDelete}
                className="bg-destructive hover:bg-destructive/90"
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </motion.div>
  );
}
