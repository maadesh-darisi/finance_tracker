import { useState } from 'react';
import * as React from 'react';
import { motion } from 'framer-motion';
import { Plus, Target, TrendingDown, Wallet, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useChallenges } from '@/hooks/useChallenges';
import { toast } from 'sonner';

const challengeTypes = [
  { value: 'no_spend', label: 'No Spend Challenge', icon: TrendingDown, description: 'Avoid spending in a category' },
  { value: 'savings_goal', label: 'Savings Goal', icon: Wallet, description: 'Save a target amount' },
  { value: 'spending_limit', label: 'Spending Limit', icon: Target, description: 'Stay under budget' },
  { value: 'investment_club', label: 'Investment Club', icon: DollarSign, description: 'Group investment goal' },
];

const categories = [
  'food', 'transport', 'shopping', 'bills', 'entertainment', 
  'health', 'education', 'other'
];

interface CreateChallengeDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onCreateChallenge?: (challengeData: any) => Promise<void>;
  children?: React.ReactNode;
}

export default function CreateChallengeDialog({ 
  open: externalOpen, 
  onOpenChange: externalOnOpenChange, 
  onCreateChallenge,
  children 
}: CreateChallengeDialogProps) {
  const { createChallenge } = useChallenges();
  const [internalOpen, setInternalOpen] = useState(false);
  
  // Use external control if provided, otherwise use internal state
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = externalOnOpenChange || setInternalOpen;
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'no_spend' as any,
    target_amount: '',
    category: '',
    start_date: '',
    end_date: '',
    is_public: true,
    max_participants: '10',
    entry_fee: '',
    prize_pool: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.title.trim()) {
      toast.error('Please enter a challenge title');
      return;
    }
    
    if (!formData.start_date || !formData.end_date) {
      toast.error('Please select start and end dates');
      return;
    }
    
    if (new Date(formData.start_date) >= new Date(formData.end_date)) {
      toast.error('End date must be after start date');
      return;
    }
    
    // Build rules object based on challenge type
    let rules: any = {};
    switch (formData.type) {
      case 'no_spend':
        rules = {
          category: formData.category,
          subcategories: []
        };
        break;
      case 'savings_goal':
        rules = {
          target: formData.target_amount ? parseFloat(formData.target_amount) : 0,
          duration: Math.ceil((new Date(formData.end_date).getTime() - new Date(formData.start_date).getTime()) / (1000 * 60 * 60 * 24))
        };
        break;
      case 'spending_limit':
        rules = {
          category: formData.category,
          limit: formData.target_amount ? parseFloat(formData.target_amount) : 0
        };
        break;
      case 'investment_club':
        const duration = Math.ceil((new Date(formData.end_date).getTime() - new Date(formData.start_date).getTime()) / (1000 * 60 * 60 * 24));
        rules = {
          monthly_amount: formData.target_amount ? Math.ceil(parseFloat(formData.target_amount) / (duration / 30)) : 0,
          duration: Math.ceil(duration / 30)
        };
        break;
    }
    
    const challengeData = {
      ...formData,
      target_amount: formData.target_amount ? parseFloat(formData.target_amount) : undefined,
      max_participants: parseInt(formData.max_participants),
      entry_fee: formData.entry_fee ? parseFloat(formData.entry_fee) : 0,
      prize_pool: formData.prize_pool ? parseFloat(formData.prize_pool) : 0,
      category: formData.category || undefined,
      rules: rules,
      metadata: { difficulty: 'medium' }
    };

    try {
      if (onCreateChallenge) {
        // Use external handler if provided
        await onCreateChallenge(challengeData);
      } else {
        // Use internal handler
        const result = await createChallenge(challengeData);
        if (result.error) {
          toast.error(result.error);
          return;
        } else {
          toast.success('Challenge created successfully! 🎯');
        }
      }
      
      // Close dialog and reset form on success
      setOpen(false);
      setFormData({
        title: '',
        description: '',
        type: 'no_spend',
        target_amount: '',
        category: '',
        start_date: '',
        end_date: '',
        is_public: true,
        max_participants: '10',
        entry_fee: '',
        prize_pool: '',
      });
    } catch (error) {
      console.error('Error creating challenge:', error);
      toast.error('Failed to create challenge');
    }
  };

  const selectedType = challengeTypes.find(t => t.value === formData.type);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children && (
        <DialogTrigger asChild>
          {children}
        </DialogTrigger>
      )}
      {!children && (
        <DialogTrigger asChild>
          <Button className="bg-gradient-primary hover:opacity-90">
            <Plus className="w-4 h-4 mr-2" />
            Create Challenge
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="glass-card border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Create New Challenge
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Challenge Type Selection */}
          <div className="space-y-3">
            <Label>Challenge Type</Label>
            <div className="grid grid-cols-2 gap-3">
              {challengeTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <motion.button
                    key={type.value}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, type: type.value as any }))}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      formData.type === type.value
                        ? 'border-primary bg-primary/10'
                        : 'border-white/10 hover:border-white/20'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{type.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{type.description}</p>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="title">Challenge Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="30-Day No Food Delivery Challenge"
                required
                className="bg-muted/50"
              />
            </div>
            
            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Challenge yourself to cook at home for 30 days..."
                className="bg-muted/50 min-h-[80px]"
              />
            </div>
          </div>

          {/* Challenge Specific Fields */}
          <div className="grid grid-cols-2 gap-4">
            {(formData.type === 'savings_goal' || formData.type === 'spending_limit' || formData.type === 'investment_club') && (
              <div>
                <Label htmlFor="target_amount">Target Amount (₹)</Label>
                <Input
                  id="target_amount"
                  type="number"
                  value={formData.target_amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, target_amount: e.target.value }))}
                  placeholder="10000"
                  required
                  className="bg-muted/50"
                />
              </div>
            )}

            {(formData.type === 'no_spend' || formData.type === 'spending_limit') && (
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger className="bg-muted/50">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category} className="capitalize">
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_date">Start Date</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                required
                className="bg-muted/50"
              />
            </div>
            
            <div>
              <Label htmlFor="end_date">End Date</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                required
                className="bg-muted/50"
              />
            </div>
          </div>

          {/* Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="max_participants">Max Participants</Label>
              <Input
                id="max_participants"
                type="number"
                value={formData.max_participants}
                onChange={(e) => setFormData(prev => ({ ...prev, max_participants: e.target.value }))}
                min="2"
                max="100"
                className="bg-muted/50"
              />
            </div>

            <div className="flex items-center space-x-2 pt-6">
              <Switch
                id="is_public"
                checked={formData.is_public}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_public: checked }))}
              />
              <Label htmlFor="is_public">Public Challenge</Label>
            </div>
          </div>

          {/* Optional: Entry Fee & Prize Pool */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="entry_fee">Entry Fee (₹) - Optional</Label>
              <Input
                id="entry_fee"
                type="number"
                value={formData.entry_fee}
                onChange={(e) => setFormData(prev => ({ ...prev, entry_fee: e.target.value }))}
                placeholder="0"
                className="bg-muted/50"
              />
            </div>
            
            <div>
              <Label htmlFor="prize_pool">Prize Pool (₹) - Optional</Label>
              <Input
                id="prize_pool"
                type="number"
                value={formData.prize_pool}
                onChange={(e) => setFormData(prev => ({ ...prev, prize_pool: e.target.value }))}
                placeholder="0"
                className="bg-muted/50"
              />
            </div>
          </div>

          <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90">
            Create Challenge
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}