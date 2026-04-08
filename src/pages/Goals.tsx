import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Target } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import GoalCard from '@/components/dashboard/GoalCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useGoals } from '@/hooks/useGoals';
import { toast } from 'sonner';

const colors = ['#8B5CF6', '#10B981', '#3B82F6', '#F97316', '#EC4899', '#EAB308'];

export default function Goals() {
  const { goals, loading, addGoal, addToGoal } = useGoals();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [color, setColor] = useState(colors[0]);
  const [addOpen, setAddOpen] = useState<string | null>(null);
  const [addAmount, setAddAmount] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await addGoal({ name, target_amount: parseFloat(targetAmount), deadline: deadline || undefined, color });
    if (result.error) { toast.error(result.error); } 
    else { toast.success('Goal created! 🎯'); setOpen(false); setName(''); setTargetAmount(''); setDeadline(''); }
  };

  const handleAddToGoal = async (id: string) => {
    const result = await addToGoal(id, parseFloat(addAmount));
    if (result?.error) { toast.error(result.error); } 
    else { toast.success('Progress updated! 🎉'); setAddOpen(null); setAddAmount(''); }
  };

  return (
    <MainLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">Savings Goals</h1>
            <p className="text-muted-foreground">Track your progress and earn badges!</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button className="bg-gradient-primary"><Plus className="w-4 h-4 mr-2" />New Goal</Button></DialogTrigger>
            <DialogContent className="glass-card border-white/10">
              <DialogHeader><DialogTitle>Create Savings Goal</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><Label>Goal Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Emergency Fund" required className="bg-muted/50" /></div>
                <div><Label>Target Amount (₹)</Label><Input type="number" value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} placeholder="100000" required className="bg-muted/50" /></div>
                <div><Label>Deadline (Optional)</Label><Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="bg-muted/50" /></div>
                <div><Label>Color</Label><div className="flex gap-2 mt-2">{colors.map((c) => <button key={c} type="button" onClick={() => setColor(c)} className={`w-8 h-8 rounded-full ${color === c ? 'ring-2 ring-white' : ''}`} style={{ backgroundColor: c }} />)}</div></div>
                <Button type="submit" className="w-full bg-gradient-primary">Create Goal</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div> : goals.length === 0 ? <div className="text-center py-12 text-muted-foreground">No goals yet. Create your first savings goal!</div> : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {goals.map((goal, i) => (
              <div key={goal.id} className="relative">
                <GoalCard id={goal.id} name={goal.name} targetAmount={goal.target_amount} currentAmount={goal.current_amount} deadline={goal.deadline} color={goal.color} badges={goal.badges} delay={i * 0.1} />
                {goal.status === 'active' && (
                  <Dialog open={addOpen === goal.id} onOpenChange={(o) => setAddOpen(o ? goal.id : null)}>
                    <DialogTrigger asChild><Button size="sm" className="absolute top-4 right-4 bg-white/10 hover:bg-white/20">Add Funds</Button></DialogTrigger>
                    <DialogContent className="glass-card border-white/10">
                      <DialogHeader><DialogTitle>Add to {goal.name}</DialogTitle></DialogHeader>
                      <div className="space-y-4">
                        <div><Label>Amount (₹)</Label><Input type="number" value={addAmount} onChange={(e) => setAddAmount(e.target.value)} placeholder="1000" className="bg-muted/50" /></div>
                        <Button onClick={() => handleAddToGoal(goal.id)} className="w-full bg-gradient-primary">Add Funds</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </MainLayout>
  );
}
