import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wallet, TrendingUp, Target, ArrowUpRight, ArrowDownRight, Plus } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import StatCard from '@/components/dashboard/StatCard';
import AccountCard from '@/components/dashboard/AccountCard';
import GoalCard from '@/components/dashboard/GoalCard';
import TransactionItem from '@/components/dashboard/TransactionItem';
import SpendingChart from '@/components/dashboard/SpendingChart';
import MonthlySpendingChart from '@/components/dashboard/MonthlySpendingChart';
import ExpenseForm from '@/components/dashboard/ExpenseForm';
import PredictionDashboard from '@/components/predictions/PredictionDashboard';
import BehavioralCoachDashboard from '@/components/behavioral/BehavioralCoachDashboard';
import QuickInsights from '@/components/behavioral/QuickInsights';
import FeatureShowcase from '@/components/dashboard/FeatureShowcase';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth-context';
import { useAccounts } from '@/hooks/useAccounts';
import { useGoals } from '@/hooks/useGoals';
import { useTransactions } from '@/hooks/useTransactions';
import { Link } from 'react-router-dom';

const categoryColors: Record<string, string> = {
  food: '#F97316', transport: '#3B82F6', shopping: '#EC4899', bills: '#EAB308',
  entertainment: '#8B5CF6', health: '#EF4444', education: '#06B6D4', income: '#10B981',
  investment: '#6366F1', transfer: '#64748B', other: '#94A3B8',
};

export default function Index() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { accounts, totalBalance, loading: accountsLoading } = useAccounts();
  const { goals, loading: goalsLoading } = useGoals();
  const { transactions, spendingByCategory, totalSpending, totalIncome, loading: txLoading } = useTransactions();

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  if (authLoading || !user) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const chartData = Object.entries(spendingByCategory).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value, color: categoryColors[name] || '#94A3B8' }));

  return (
    <MainLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back! Here's your financial overview.</p>
          </div>
          <Link to="/accounts"><Button className="bg-gradient-primary hover:opacity-90"><Plus className="w-4 h-4 mr-2" />Add Account</Button></Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Balance" value={`₹${totalBalance.toLocaleString('en-IN')}`} icon={Wallet} gradient="primary" delay={0} />
          <StatCard title="Monthly Income" value={`₹${totalIncome.toLocaleString('en-IN')}`} icon={ArrowUpRight} change="+12.5%" changeType="positive" gradient="success" delay={0.1} />
          <StatCard title="Monthly Spending" value={`₹${totalSpending.toLocaleString('en-IN')}`} icon={ArrowDownRight} change="-8.2%" changeType="positive" gradient="warning" delay={0.2} />
          <StatCard title="Active Goals" value={goals.filter(g => g.status === 'active').length.toString()} icon={Target} gradient="accent" delay={0.3} />
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="predictions">AI Predictions</TabsTrigger>
            <TabsTrigger value="coach">AI Coach</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* Expense Form */}
                <ExpenseForm />

                <div className="glass-card rounded-2xl p-6 border border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-semibold text-lg">Your Accounts</h3>
                    <Link to="/accounts" className="text-sm text-primary hover:underline">View all</Link>
                  </div>
                  {accountsLoading ? <div className="h-32 flex items-center justify-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div> : accounts.length === 0 ? <p className="text-muted-foreground text-center py-8">No accounts yet. Add your first account!</p> : <div className="space-y-3">{accounts.slice(0, 3).map((acc, i) => <AccountCard key={acc.id} {...acc} delay={i * 0.1} />)}</div>}
                </div>

                <div className="glass-card rounded-2xl p-6 border border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-semibold text-lg">Recent Transactions</h3>
                    <Link to="/transactions" className="text-sm text-primary hover:underline">View all</Link>
                  </div>
                  {txLoading ? <div className="h-32 flex items-center justify-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div> : transactions.length === 0 ? <p className="text-muted-foreground text-center py-8">No transactions yet.</p> : <div>{transactions.slice(0, 5).map((tx, i) => <TransactionItem key={tx.id} {...tx} date={tx.transaction_date} delay={i * 0.05} />)}</div>}
                </div>
              </div>

              <div className="space-y-6">
                <MonthlySpendingChart transactions={transactions} />
                
                {chartData.length > 0 && <SpendingChart data={chartData} />}
                
                <QuickInsights />
                
                <FeatureShowcase />
                
                <div className="glass-card rounded-2xl p-6 border border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-semibold text-lg">Savings Goals</h3>
                    <Link to="/goals" className="text-sm text-primary hover:underline">View all</Link>
                  </div>
                  {goalsLoading ? <div className="h-32 flex items-center justify-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div> : goals.length === 0 ? <p className="text-muted-foreground text-center py-8">No goals yet.</p> : <div className="space-y-4">{goals.slice(0, 2).map((goal, i) => <GoalCard key={goal.id} id={goal.id} name={goal.name} targetAmount={goal.target_amount} currentAmount={goal.current_amount} deadline={goal.deadline} color={goal.color} badges={goal.badges} delay={i * 0.1} />)}</div>}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="predictions">
            <PredictionDashboard />
          </TabsContent>

          <TabsContent value="coach">
            <BehavioralCoachDashboard />
          </TabsContent>
        </Tabs>
      </motion.div>
    </MainLayout>
  );
}
