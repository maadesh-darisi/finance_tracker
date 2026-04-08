import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { Transaction } from '@/hooks/useTransactions';

interface MonthlySpendingChartProps {
  transactions: Transaction[];
}

export default function MonthlySpendingChart({ transactions }: MonthlySpendingChartProps) {
  // Get last 6 months of data
  const getMonthlyData = () => {
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const monthDate = subMonths(now, i);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);
      
      const monthExpenses = transactions
        .filter(tx => tx.amount < 0)
        .filter(tx => {
          const txDate = parseISO(tx.transaction_date);
          return txDate >= monthStart && txDate <= monthEnd;
        })
        .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
      
      months.push({
        month: format(monthDate, 'MMM'),
        fullMonth: format(monthDate, 'MMMM yyyy'),
        amount: monthExpenses,
      });
    }
    
    return months;
  };

  const data = getMonthlyData();
  const maxAmount = Math.max(...data.map(d => d.amount), 1);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="glass-card rounded-2xl p-6 border border-white/10"
    >
      <h3 className="font-display font-semibold text-lg text-foreground mb-4">
        Monthly Expenses
      </h3>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
            <XAxis 
              dataKey="month" 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-popover border border-border rounded-lg px-3 py-2 shadow-lg">
                      <p className="font-medium text-foreground">{data.fullMonth}</p>
                      <p className="text-sm text-muted-foreground">
                        ₹{data.amount.toLocaleString('en-IN')}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar 
              dataKey="amount" 
              fill="url(#barGradient)" 
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            />
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" />
                <stop offset="100%" stopColor="hsl(var(--primary) / 0.6)" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-white/10">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">This month</span>
          <span className="font-semibold text-foreground">
            ₹{data[data.length - 1]?.amount.toLocaleString('en-IN') || 0}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
