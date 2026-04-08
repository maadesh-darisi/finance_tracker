import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Calendar, Calculator, TrendingUp, PieChart, Filter, Search } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTransactions } from '@/hooks/useTransactions';

interface TaxableTransaction {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  tax_category: 'deductible' | 'taxable_income' | 'capital_gains' | 'exempt';
  tax_amount?: number;
}

const taxCategories = [
  { value: 'deductible', label: 'Tax Deductible', color: 'bg-green-500', description: 'Expenses that can reduce taxable income' },
  { value: 'taxable_income', label: 'Taxable Income', color: 'bg-red-500', description: 'Income subject to taxation' },
  { value: 'capital_gains', label: 'Capital Gains', color: 'bg-blue-500', description: 'Gains from investments' },
  { value: 'exempt', label: 'Tax Exempt', color: 'bg-gray-500', description: 'Income not subject to tax' },
];

const deductibleCategories = [
  'health', 'education', 'investment', 'insurance', 'charity'
];

export default function TaxReports() {
  const { transactions } = useTransactions();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  // Process transactions for tax purposes
  const processTaxableTransactions = (): TaxableTransaction[] => {
    return transactions
      .filter(tx => new Date(tx.transaction_date).getFullYear().toString() === selectedYear)
      .map(tx => {
        let tax_category: TaxableTransaction['tax_category'] = 'exempt';
        
        if (tx.amount > 0) {
          // Income transactions
          if (tx.category === 'income') {
            tax_category = 'taxable_income';
          } else if (tx.category === 'investment') {
            tax_category = 'capital_gains';
          }
        } else {
          // Expense transactions
          if (deductibleCategories.includes(tx.category)) {
            tax_category = 'deductible';
          }
        }

        return {
          id: tx.id,
          date: tx.transaction_date,
          description: tx.description || 'Transaction',
          category: tx.category,
          amount: tx.amount,
          tax_category,
          tax_amount: tax_category === 'taxable_income' ? Math.abs(tx.amount) * 0.3 : undefined, // Assuming 30% tax rate
        };
      });
  };

  const taxableTransactions = processTaxableTransactions();
  
  // Filter transactions based on search and category
  const filteredTransactions = taxableTransactions.filter(tx => {
    const matchesSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tx.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || tx.tax_category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate tax summary
  const taxSummary = taxableTransactions.reduce((acc, tx) => {
    if (!acc[tx.tax_category]) {
      acc[tx.tax_category] = { count: 0, amount: 0 };
    }
    acc[tx.tax_category].count++;
    acc[tx.tax_category].amount += Math.abs(tx.amount);
    return acc;
  }, {} as Record<string, { count: number; amount: number }>);

  const totalTaxableIncome = taxSummary.taxable_income?.amount || 0;
  const totalDeductions = taxSummary.deductible?.amount || 0;
  const totalCapitalGains = taxSummary.capital_gains?.amount || 0;
  const estimatedTax = (totalTaxableIncome * 0.3) + (totalCapitalGains * 0.15); // Simplified tax calculation

  const availableYears = Array.from(new Set(transactions.map(tx => 
    new Date(tx.transaction_date).getFullYear().toString()
  ))).sort().reverse();

  const handleExportReport = () => {
    const csvContent = [
      ['Date', 'Description', 'Category', 'Amount', 'Tax Category', 'Tax Amount'].join(','),
      ...filteredTransactions.map(tx => [
        tx.date,
        `"${tx.description}"`,
        tx.category,
        tx.amount,
        tx.tax_category,
        tx.tax_amount || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tax-report-${selectedYear}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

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
            <h1 className="text-3xl font-display font-bold">Tax Reports</h1>
            <p className="text-muted-foreground">Generate and manage your tax-related financial reports</p>
          </div>
          
          <div className="flex gap-2">
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableYears.map(year => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button onClick={handleExportReport} className="bg-gradient-primary">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Tax Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Taxable Income</p>
                <p className="text-2xl font-bold">₹{totalTaxableIncome.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </Card>
          
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                <Calculator className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Deductions</p>
                <p className="text-2xl font-bold">₹{totalDeductions.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </Card>
          
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <PieChart className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Capital Gains</p>
                <p className="text-2xl font-bold">₹{totalCapitalGains.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </Card>
          
          <Card className="glass-card border-white/10 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                <FileText className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Estimated Tax</p>
                <p className="text-2xl font-bold">₹{estimatedTax.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </Card>
        </div>

        <Tabs defaultValue="transactions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50">
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="deductions">Deductions</TabsTrigger>
          </TabsList>

          <TabsContent value="transactions" className="space-y-6">
            {/* Filters */}
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search transactions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-48">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {taxCategories.map(cat => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Transactions List */}
            <div className="space-y-3">
              {filteredTransactions.map((tx, index) => {
                const taxCategoryInfo = taxCategories.find(cat => cat.value === tx.tax_category);
                
                return (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="glass-card border-white/10 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${taxCategoryInfo?.color}`} />
                          
                          <div>
                            <h3 className="font-medium">{tx.description}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <span>{new Date(tx.date).toLocaleDateString('en-IN')}</span>
                              <span>•</span>
                              <Badge variant="outline" className="capitalize text-xs">
                                {tx.category}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center gap-4">
                            <div>
                              <p className={`font-semibold ${tx.amount >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {tx.amount >= 0 ? '+' : ''}₹{Math.abs(tx.amount).toLocaleString('en-IN')}
                              </p>
                              {tx.tax_amount && (
                                <p className="text-xs text-muted-foreground">
                                  Tax: ₹{tx.tax_amount.toLocaleString('en-IN')}
                                </p>
                              )}
                            </div>
                            
                            <Badge 
                              variant="outline" 
                              className={`${taxCategoryInfo?.color}/20 border-current text-xs`}
                            >
                              {taxCategoryInfo?.label}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="summary" className="space-y-6">
            {/* Tax Category Breakdown */}
            <div className="grid gap-4">
              {taxCategories.map(category => {
                const data = taxSummary[category.value];
                if (!data || data.count === 0) return null;
                
                return (
                  <Card key={category.value} className="glass-card border-white/10 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg ${category.color}/20 flex items-center justify-center`}>
                          <div className={`w-4 h-4 rounded-full ${category.color}`} />
                        </div>
                        <div>
                          <h3 className="font-semibold">{category.label}</h3>
                          <p className="text-sm text-muted-foreground">{category.description}</p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-2xl font-bold">₹{data.amount.toLocaleString('en-IN')}</p>
                        <p className="text-sm text-muted-foreground">{data.count} transaction{data.count > 1 ? 's' : ''}</p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="deductions" className="space-y-6">
            {/* Deduction Categories */}
            <div className="grid gap-4">
              {deductibleCategories.map(category => {
                const categoryTransactions = filteredTransactions.filter(tx => 
                  tx.category === category && tx.tax_category === 'deductible'
                );
                
                if (categoryTransactions.length === 0) return null;
                
                const totalAmount = categoryTransactions.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
                
                return (
                  <Card key={category} className="glass-card border-white/10 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold capitalize">{category} Deductions</h3>
                        <p className="text-sm text-muted-foreground">
                          {categoryTransactions.length} transaction{categoryTransactions.length > 1 ? 's' : ''}
                        </p>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-xl font-bold text-green-400">₹{totalAmount.toLocaleString('en-IN')}</p>
                        <p className="text-sm text-muted-foreground">
                          Tax Saved: ₹{(totalAmount * 0.3).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      {categoryTransactions.slice(0, 3).map(tx => (
                        <div key={tx.id} className="flex justify-between text-sm">
                          <span>{tx.description}</span>
                          <span>₹{Math.abs(tx.amount).toLocaleString('en-IN')}</span>
                        </div>
                      ))}
                      {categoryTransactions.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          +{categoryTransactions.length - 3} more transactions
                        </p>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>

        {/* Empty State */}
        {filteredTransactions.length === 0 && (
          <Card className="glass-card border-white/10 p-12 text-center">
            <FileText className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="font-display font-semibold text-lg mb-2">No Tax Data Found</h3>
            <p className="text-muted-foreground mb-4">
              No transactions found for the selected year and filters. 
              Add some transactions to generate tax reports.
            </p>
          </Card>
        )}
      </motion.div>
    </MainLayout>
  );
}