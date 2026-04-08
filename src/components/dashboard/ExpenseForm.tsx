import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, CalendarIcon, Trash2, Pencil, Wallet, TrendingDown } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useTransactions } from "@/hooks/useTransactions";
import { useAccounts } from "@/hooks/useAccounts";
import { Constants } from "@/integrations/supabase/types";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

const categories = Constants.public.Enums.transaction_category;

const categoryColors: Record<string, string> = {
  food: "bg-orange-500/20 text-orange-400",
  transport: "bg-blue-500/20 text-blue-400",
  shopping: "bg-pink-500/20 text-pink-400",
  bills: "bg-yellow-500/20 text-yellow-400",
  entertainment: "bg-purple-500/20 text-purple-400",
  health: "bg-red-500/20 text-red-400",
  education: "bg-cyan-500/20 text-cyan-400",
  income: "bg-emerald-500/20 text-emerald-400",
  investment: "bg-indigo-500/20 text-indigo-400",
  transfer: "bg-slate-500/20 text-slate-400",
  other: "bg-gray-500/20 text-gray-400",
};

const expenseCategories = categories.filter(c => c !== 'income');

export default function ExpenseForm() {
  const { transactions, loading, addTransaction, deleteTransaction, refetch } = useTransactions();
  const { accounts, addAccount } = useAccounts();
  const [activeTab, setActiveTab] = useState<"expense" | "income">("expense");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [expenseDate, setExpenseDate] = useState<Date>();
  const [incomeDate, setIncomeDate] = useState<Date>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  const [expenseForm, setExpenseForm] = useState({
    name: "",
    amount: "",
    category: "" as typeof categories[number] | "",
  });

  const [incomeForm, setIncomeForm] = useState({
    source: "",
    amount: "",
    description: "",
  });

  const getOrCreateAccount = async () => {
    let accountId = accounts?.[0]?.id;
    
    if (!accountId) {
      const newAccount = await addAccount({
        name: "Default Wallet",
        type: "wallet",
        balance: 0,
      });
      if (newAccount?.data?.id) {
        accountId = newAccount.data.id;
      } else {
        toast({
          title: "Error",
          description: newAccount?.error || "Failed to create default account. Please add an account first.",
          variant: "destructive",
        });
        return null;
      }
    }
    return accountId;
  };

  const handleAddExpense = async () => {
    if (!expenseForm.name || !expenseForm.amount || !expenseForm.category) return;
    
    setIsSubmitting(true);
    try {
      const accountId = await getOrCreateAccount();
      if (!accountId) {
        setIsSubmitting(false);
        return;
      }
      
      const result = await addTransaction({
        amount: -Math.abs(parseFloat(expenseForm.amount)),
        category: expenseForm.category as typeof categories[number],
        merchant: expenseForm.name,
        description: expenseForm.name,
        account_id: accountId,
        transaction_date: expenseDate ? expenseDate.toISOString() : new Date().toISOString(),
      });
      
      if (result.error) {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: "Expense added successfully!",
        });
        setExpenseForm({ name: "", amount: "", category: "" });
        setExpenseDate(undefined);
        refetch();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add expense",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddIncome = async () => {
    if (!incomeForm.source || !incomeForm.amount) return;
    
    setIsSubmitting(true);
    try {
      const accountId = await getOrCreateAccount();
      if (!accountId) {
        setIsSubmitting(false);
        return;
      }
      
      const result = await addTransaction({
        amount: Math.abs(parseFloat(incomeForm.amount)),
        category: "income",
        merchant: incomeForm.source,
        description: incomeForm.description || incomeForm.source,
        account_id: accountId,
        transaction_date: incomeDate ? incomeDate.toISOString() : new Date().toISOString(),
      });
      
      if (result.error) {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: "Income added successfully!",
        });
        setIncomeForm({ source: "", amount: "", description: "" });
        setIncomeDate(undefined);
        refetch();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add income",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExpense = async (transactionId: string) => {
    setDeletingId(transactionId);
    try {
      const result = await deleteTransaction(transactionId);
      
      if (result.error) {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: "Expense deleted successfully!",
        });
        refetch();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete expense",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const filteredExpenses = transactions
    ?.filter(tx => tx.amount < 0)
    ?.filter(tx => filterCategory === "all" || tx.category === filterCategory)
    ?.slice(0, 10);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-6 border border-white/10 space-y-6"
    >
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "expense" | "income")}>
        <TabsList className="grid w-full grid-cols-2 bg-background/50">
          <TabsTrigger value="expense" className="data-[state=active]:bg-destructive/20 data-[state=active]:text-destructive">
            <TrendingDown className="w-4 h-4 mr-2" />
            Add Expense
          </TabsTrigger>
          <TabsTrigger value="income" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">
            <Wallet className="w-4 h-4 mr-2" />
            Add Income
          </TabsTrigger>
        </TabsList>

        <TabsContent value="expense" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              placeholder="Expense Name"
              value={expenseForm.name}
              onChange={(e) => setExpenseForm({ ...expenseForm, name: e.target.value })}
              className="bg-background/50 border-white/20 h-12"
            />
            <Input
              type="number"
              placeholder="Amount"
              value={expenseForm.amount}
              onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
              className="bg-background/50 border-white/20 h-12"
            />
            <Select
              value={expenseForm.category}
              onValueChange={(value: typeof categories[number]) => setExpenseForm({ ...expenseForm, category: value })}
            >
              <SelectTrigger className="bg-background/50 border-white/20 h-12">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent className="bg-background border-white/10">
                {expenseCategories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1).replace("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "h-12 justify-start text-left font-normal bg-background/50 border-white/20",
                    !expenseDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {expenseDate ? format(expenseDate, "dd-MM-yyyy") : "dd-mm-yyyy"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-background border-white/10" align="start">
                <Calendar
                  mode="single"
                  selected={expenseDate}
                  onSelect={setExpenseDate}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          <Button
            onClick={handleAddExpense}
            disabled={!expenseForm.name || !expenseForm.amount || !expenseForm.category || isSubmitting}
            className="w-full h-12 bg-gradient-to-r from-destructive to-destructive/80 text-destructive-foreground font-semibold text-base rounded-xl hover:opacity-90 transition-opacity"
          >
            <Plus className="w-5 h-5 mr-2" />
            {isSubmitting ? "Adding..." : "Add Expense"}
          </Button>
        </TabsContent>

        <TabsContent value="income" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              placeholder="Income Source (e.g., Salary, Freelance)"
              value={incomeForm.source}
              onChange={(e) => setIncomeForm({ ...incomeForm, source: e.target.value })}
              className="bg-background/50 border-white/20 h-12"
            />
            <Input
              type="number"
              placeholder="Amount"
              value={incomeForm.amount}
              onChange={(e) => setIncomeForm({ ...incomeForm, amount: e.target.value })}
              className="bg-background/50 border-white/20 h-12"
            />
            <Input
              placeholder="Description (optional)"
              value={incomeForm.description}
              onChange={(e) => setIncomeForm({ ...incomeForm, description: e.target.value })}
              className="bg-background/50 border-white/20 h-12"
            />
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "h-12 justify-start text-left font-normal bg-background/50 border-white/20",
                    !incomeDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {incomeDate ? format(incomeDate, "dd-MM-yyyy") : "dd-mm-yyyy"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-background border-white/10" align="start">
                <Calendar
                  mode="single"
                  selected={incomeDate}
                  onSelect={setIncomeDate}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          <Button
            onClick={handleAddIncome}
            disabled={!incomeForm.source || !incomeForm.amount || isSubmitting}
            className="w-full h-12 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold text-base rounded-xl hover:opacity-90 transition-opacity"
          >
            <Plus className="w-5 h-5 mr-2" />
            {isSubmitting ? "Adding..." : "Add Income"}
          </Button>
        </TabsContent>
      </Tabs>

      {/* Filter */}
      <div className="flex items-center gap-3 pt-2">
        <span className="text-sm text-muted-foreground">Filter by Category:</span>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-40 bg-background/50 border-white/20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-background border-white/10">
            <SelectItem value="all">All</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1).replace("_", " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Expenses Table */}
      <div className="rounded-xl border border-white/10 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="text-muted-foreground">Name</TableHead>
              <TableHead className="text-muted-foreground">Amount</TableHead>
              <TableHead className="text-muted-foreground">Category</TableHead>
              <TableHead className="text-muted-foreground">Date</TableHead>
              <TableHead className="text-muted-foreground text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                </TableCell>
              </TableRow>
            ) : filteredExpenses?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No expenses found. Add your first expense above!
                </TableCell>
              </TableRow>
            ) : (
              filteredExpenses?.map((expense) => (
                <TableRow key={expense.id} className="border-white/10">
                  <TableCell className="font-medium">{expense.merchant || expense.description || "Expense"}</TableCell>
                  <TableCell className="text-destructive font-semibold">
                    ₹{Math.abs(expense.amount).toLocaleString("en-IN")}
                  </TableCell>
                  <TableCell>
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium", categoryColors[expense.category])}>
                      {expense.category.charAt(0).toUpperCase() + expense.category.slice(1)}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(expense.transaction_date), "dd-MM-yyyy")}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            disabled={deletingId === expense.id}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-background border-white/10">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Expense</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this expense? This action cannot be undone.
                              <br />
                              <span className="font-medium text-foreground mt-2 block">
                                {expense.merchant || expense.description || "Expense"} - ₹{Math.abs(expense.amount).toLocaleString("en-IN")}
                              </span>
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="bg-background/50 border-white/20">Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDeleteExpense(expense.id)}
                              className="bg-destructive hover:bg-destructive/90"
                              disabled={deletingId === expense.id}
                            >
                              {deletingId === expense.id ? "Deleting..." : "Delete"}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  );
}