import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Plus, DollarSign, PieChart, BarChart3, Target, Calendar } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

interface Investment {
  id: string;
  name: string;
  type: 'stocks' | 'mutual_funds' | 'bonds' | 'crypto' | 'real_estate' | 'gold' | 'fd' | 'other';
  amount_invested: number;
  current_value: number;
  purchase_date: string;
  platform?: string;
  notes?: string;
}

const investmentTypes = [
  { value: 'stocks', label: 'Stocks', icon: TrendingUp, color: 'bg-blue-500' },
  { value: 'mutual_funds', label: 'Mutual Funds', icon: PieChart, color: 'bg-green-500' },
  { value: 'bonds', label: 'Bonds', icon: BarChart3, color: 'bg-yellow-500' },
  { value: 'crypto', label: 'Cryptocurrency', icon: DollarSign, color: 'bg-orange-500' },
  { value: 'real_estate', label: 'Real Estate', icon: Target, color: 'bg-purple-500' },
  { value: 'gold', label: 'Gold', icon: DollarSign, color: 'bg-amber-500' },
  { value: 'fd', label: 'Fixed Deposit', icon: Calendar, color: 'bg-indigo-500' },
  { value: 'other', label: 'Other', icon: DollarSign, color: 'bg-gray-500' },
];

export default function Investments() {
  const [investments, setInvestments] = useState<Investment[]>([]);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newInvestment, setNewInvestment] = useState({
    name: '',
    type: 'stocks' as Investment['type'],
    amount_invested: '',
    current_value: '',
    purchase_date: '',
    platform: '',
    notes: '',
  });

  const totalInvested = investments.reduce((sum, inv) => sum + inv.amount_invested, 0);
  const totalCurrentValue = investments.reduce((sum, inv) => sum + inv.current_value, 0);
  const totalGainLoss = totalCurrentValue - totalInvested;
  const totalGainLossPercentage = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

  const handleAddInvestment = () => {
    if (!newInvestment.name || !newInvestment.amount_invested || !newInvestment.current_value) {
      toast.error('Please fill in all required fields');
      return;
    }

    const investment: Investment = {
      id: Date.now().toString(),
      name: newInvestment.name,
      type: newInvestment.type,
      amount_invested: parseFloat(newInvestment.amount_invested),
      current_value: parseFloat(newInvestment.current_value),
      purchase_date: newInvestment.purchase_date || new Date().toISOString().split('T')[0],
      platform: newInvestment.platform,
      notes: newInvestment.notes,
    };

    setInvestments([...investments, investment]);
    setNewInvestment({
      name: '',
      type: 'stocks',
      amount_invested: '',
      current_value: '',
      purchase_date: '',
      platform: '',
      notes: '',
    });
    setIsAddDialogOpen(false);
    toast.success('Investment added successfully!');
  };

  const getInvestmentTypeInfo = (type: Investment['type']) => {
    return investmentTypes.find(t => t.value === type) || investmentTypes[0];
  };

  const investmentsByType = investments.reduce((acc, inv) => {
    if (!acc[inv.type]) {
      acc[inv.type] = { count: 0, invested: 0, current: 0 };
    }
    acc[inv.type].count++;
    acc[inv.type].invested += inv.amount_invested;
    acc[inv.type].current += inv.current_value;
    return acc;
  }, {} as Record<string, { count: number; invested: number; current: number }>);

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">Investments</h1>
            <p className="text-muted-foreground">Track and manage your investment portfolio</p>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-primary">
                <Plus className="w-4 h-4 mr-2" />
                Add Investment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Investment</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Investment Name *</Label>
                  <Input
                    id="name"
                    value={newInvestment.name}
                    onChange={(e) => setNewInvestment({ ...newInvestment, name: e.target.value })}
                    placeholder="e.g., HDFC Bank, SBI Mutual Fund"
                  />
                </div>
                
                <div>
                  <Label htmlFor="type">Type *</Label>
                  <Select value={newInvestment.type} onValueChange={(value: Investment['type']) => setNewInvestment({ ...newInvestment, type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {investmentTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="invested">Amount Invested *</Label>
                    <Input
                      id="invested"
                      type="number"
                      value={newInvestment.amount_invested}
                      onChange={(e) => setNewInvestment({ ...newInvestment, amount_invested: e.target.value })}
                      placeholder="50000"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="current">Current Value *</Label>
                    <Input
                      id="current"
                      type="number"
                      value={newInvestment.current_value}
                      onChange={(e) => setNewInvestment({ ...newInvestment, current_value: e.target.value })}
                      placeholder="55000"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="date">Purchase Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={newInvestment.purchase_date}
                    onChange={(e) => setNewInvestment({ ...newInvestment, purchase_date: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="platform">Platform</Label>
                  <Input
                    id="platform"
                    value={newInvestment.platform}
                    onChange={(e) => setNewInvestment({ ...newInvestment, platform: e.target.value })}
                    placeholder="e.g., Zerodha, Groww, WazirX"
                  />
                </div>
                
                <Button onClick={handleAddInvestment} className="w-full">
                  Add Investment
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Invested</p>
                <p className="text-2xl font-bold">₹{totalInvested.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </Card>
          
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Current Value</p>
                <p className="text-2xl font-bold">₹{totalCurrentValue.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </Card>
          
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl ${totalGainLoss >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'} flex items-center justify-center`}>
                <TrendingUp className={`w-6 h-6 ${totalGainLoss >= 0 ? 'text-green-400' : 'text-red-400'}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total P&L</p>
                <p className={`text-2xl font-bold ${totalGainLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {totalGainLoss >= 0 ? '+' : ''}₹{totalGainLoss.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </Card>
          
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl ${totalGainLossPercentage >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'} flex items-center justify-center`}>
                <BarChart3 className={`w-6 h-6 ${totalGainLossPercentage >= 0 ? 'text-green-400' : 'text-red-400'}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Returns</p>
                <p className={`text-2xl font-bold ${totalGainLossPercentage >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {totalGainLossPercentage >= 0 ? '+' : ''}{totalGainLossPercentage.toFixed(2)}%
                </p>
              </div>
            </div>
          </Card>
        </div>

        <Tabs defaultValue="portfolio" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-muted/50">
            <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
            <TabsTrigger value="allocation">Asset Allocation</TabsTrigger>
          </TabsList>

          <TabsContent value="portfolio" className="space-y-6">
            {/* Individual Investments */}
            <div className="grid gap-4">
              {investments.map((investment, index) => {
                const typeInfo = getInvestmentTypeInfo(investment.type);
                const Icon = typeInfo.icon;
                const gainLoss = investment.current_value - investment.amount_invested;
                const gainLossPercentage = (gainLoss / investment.amount_invested) * 100;
                
                return (
                  <motion.div
                    key={investment.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="glass-card border-white/10 p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl ${typeInfo.color}/20 flex items-center justify-center`}>
                            <Icon className={`w-6 h-6 text-white`} />
                          </div>
                          
                          <div>
                            <h3 className="font-semibold text-lg">{investment.name}</h3>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="capitalize">
                                {typeInfo.label}
                              </Badge>
                              {investment.platform && (
                                <Badge variant="secondary" className="text-xs">
                                  {investment.platform}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">Invested</p>
                              <p className="font-semibold">₹{investment.amount_invested.toLocaleString('en-IN')}</p>
                            </div>
                            
                            <div>
                              <p className="text-sm text-muted-foreground">Current</p>
                              <p className="font-semibold">₹{investment.current_value.toLocaleString('en-IN')}</p>
                            </div>
                            
                            <div>
                              <p className="text-sm text-muted-foreground">P&L</p>
                              <p className={`font-semibold ${gainLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {gainLoss >= 0 ? '+' : ''}₹{gainLoss.toLocaleString('en-IN')}
                              </p>
                              <p className={`text-sm ${gainLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                ({gainLoss >= 0 ? '+' : ''}{gainLossPercentage.toFixed(2)}%)
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {investment.purchase_date && (
                        <div className="mt-4 pt-4 border-t border-white/10">
                          <p className="text-sm text-muted-foreground">
                            Purchased on {new Date(investment.purchase_date).toLocaleDateString('en-IN')}
                          </p>
                        </div>
                      )}
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="allocation" className="space-y-6">
            {/* Asset Allocation */}
            <div className="grid gap-4">
              {Object.entries(investmentsByType).map(([type, data]) => {
                const typeInfo = getInvestmentTypeInfo(type as Investment['type']);
                const Icon = typeInfo.icon;
                const percentage = totalCurrentValue > 0 ? (data.current / totalCurrentValue) * 100 : 0;
                const gainLoss = data.current - data.invested;
                
                return (
                  <Card key={type} className="glass-card border-white/10 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg ${typeInfo.color}/20 flex items-center justify-center`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{typeInfo.label}</h3>
                          <p className="text-sm text-muted-foreground">{data.count} investment{data.count > 1 ? 's' : ''}</p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-semibold">₹{data.current.toLocaleString('en-IN')}</p>
                        <p className="text-sm text-muted-foreground">{percentage.toFixed(1)}% of portfolio</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Allocation</span>
                        <span>{percentage.toFixed(1)}%</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                    
                    <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Invested</p>
                        <p className="font-medium">₹{data.invested.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Current</p>
                        <p className="font-medium">₹{data.current.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">P&L</p>
                        <p className={`font-medium ${gainLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {gainLoss >= 0 ? '+' : ''}₹{gainLoss.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>

        {/* Empty State */}
        {investments.length === 0 && (
          <Card className="glass-card border-white/10 p-12 text-center">
            <TrendingUp className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="font-display font-semibold text-lg mb-2">No Investments Yet</h3>
            <p className="text-muted-foreground mb-4">
              Start building your investment portfolio by adding your first investment.
            </p>
            <Button onClick={() => setIsAddDialogOpen(true)} className="bg-gradient-primary">
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Investment
            </Button>
          </Card>
        )}
      </motion.div>
    </MainLayout>
  );
}