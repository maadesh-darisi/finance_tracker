import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Wallet, CreditCard, Landmark, PiggyBank } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import AccountCard from '@/components/dashboard/AccountCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAccounts } from '@/hooks/useAccounts';
import { toast } from 'sonner';

const accountTypes = [
  { value: 'bank', label: 'Bank Account', icon: Landmark },
  { value: 'credit_card', label: 'Credit Card', icon: CreditCard },
  { value: 'wallet', label: 'Wallet', icon: Wallet },
  { value: 'investment', label: 'Investment', icon: PiggyBank },
];

const colors = ['#10B981', '#3B82F6', '#8B5CF6', '#F97316', '#EC4899', '#EAB308'];

export default function Accounts() {
  const { accounts, loading, addAccount, totalBalance } = useAccounts();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<'bank' | 'credit_card' | 'wallet' | 'investment'>('bank');
  const [balance, setBalance] = useState('');
  const [institution, setInstitution] = useState('');
  const [color, setColor] = useState(colors[0]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await addAccount({ name, type, balance: parseFloat(balance) || 0, institution, color });
    if (result.error) { toast.error(result.error); } 
    else { toast.success('Account added!'); setOpen(false); setName(''); setBalance(''); setInstitution(''); }
  };

  return (
    <MainLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">Accounts</h1>
            <p className="text-muted-foreground">Manage all your financial accounts</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button className="bg-gradient-primary"><Plus className="w-4 h-4 mr-2" />Add Account</Button></DialogTrigger>
            <DialogContent className="glass-card border-white/10">
              <DialogHeader><DialogTitle>Add New Account</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><Label>Account Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="My Savings" required className="bg-muted/50" /></div>
                <div><Label>Type</Label><Select value={type} onValueChange={(v: any) => setType(v)}><SelectTrigger className="bg-muted/50"><SelectValue /></SelectTrigger><SelectContent>{accountTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Balance (₹)</Label><Input type="number" value={balance} onChange={(e) => setBalance(e.target.value)} placeholder="0" className="bg-muted/50" /></div>
                <div><Label>Institution</Label><Input value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="HDFC Bank" className="bg-muted/50" /></div>
                <div><Label>Color</Label><div className="flex gap-2 mt-2">{colors.map((c) => <button key={c} type="button" onClick={() => setColor(c)} className={`w-8 h-8 rounded-full ${color === c ? 'ring-2 ring-white' : ''}`} style={{ backgroundColor: c }} />)}</div></div>
                <Button type="submit" className="w-full bg-gradient-primary">Add Account</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-white/10">
          <p className="text-muted-foreground text-sm">Total Balance</p>
          <p className="text-4xl font-display font-bold text-gradient-primary">₹{totalBalance.toLocaleString('en-IN')}</p>
        </div>

        {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div> : accounts.length === 0 ? <div className="text-center py-12 text-muted-foreground">No accounts yet. Add your first account!</div> : <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{accounts.map((acc, i) => <AccountCard key={acc.id} {...acc} delay={i * 0.1} />)}</div>}
      </motion.div>
    </MainLayout>
  );
}
