import { supabase } from '@/integrations/supabase/client';

export interface SpendingPattern {
  day_of_week: number; // 0-6 (Sunday-Saturday)
  hour_of_day: number; // 0-23
  category: string;
  amount: number;
  location?: string;
  mood?: 'happy' | 'sad' | 'stressed' | 'excited' | 'neutral';
  trigger?: 'social' | 'boredom' | 'celebration' | 'stress' | 'routine';
}

export interface BehavioralInsight {
  id: string;
  type: 'impulse_warning' | 'emotional_spending' | 'pattern_alert' | 'achievement' | 'suggestion';
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  category?: string;
  suggested_action?: string;
  confidence_score: number;
  created_at: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'savings' | 'budgeting' | 'consistency' | 'improvement' | 'milestone';
  criteria: any;
  reward_points: number;
  unlocked_at?: string;
  progress?: number;
  total_required?: number;
}

export interface SpendingPersonality {
  type: 'conservative' | 'balanced' | 'impulsive' | 'social_spender' | 'stress_spender';
  traits: string[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  confidence: number;
}

export class BehavioralAICoach {
  private userId: string;
  private transactions: any[] = [];
  private patterns: SpendingPattern[] = [];

  constructor(userId: string, transactions: any[] = []) {
    this.userId = userId;
    this.transactions = transactions;
    this.analyzePatterns();
  }

  private analyzePatterns() {
    console.log('🧠 Analyzing behavioral spending patterns...');
    
    this.patterns = this.transactions.map(tx => {
      const date = new Date(tx.transaction_date);
      return {
        day_of_week: date.getDay(),
        hour_of_day: date.getHours(),
        category: tx.category,
        amount: Math.abs(tx.amount),
        location: tx.merchant,
        // These would be collected from user input or inferred
        mood: this.inferMood(tx),
        trigger: this.inferTrigger(tx),
      };
    });
  }

  private inferMood(transaction: any): SpendingPattern['mood'] {
    const amount = Math.abs(transaction.amount);
    const category = transaction.category;
    const date = new Date(transaction.transaction_date);
    const dayOfWeek = date.getDay();
    
    // Simple mood inference based on spending patterns
    if (category === 'entertainment' && amount > 2000) return 'excited';
    if (category === 'food' && dayOfWeek === 0 && amount > 1000) return 'happy'; // Sunday treats
    if (category === 'shopping' && amount > 5000) return 'stressed'; // Stress shopping
    if (category === 'health' || category === 'education') return 'neutral';
    
    return 'neutral';
  }

  private inferTrigger(transaction: any): SpendingPattern['trigger'] {
    const amount = Math.abs(transaction.amount);
    const category = transaction.category;
    const date = new Date(transaction.transaction_date);
    const dayOfWeek = date.getDay();
    const hour = date.getHours();
    
    // Infer spending triggers
    if (dayOfWeek >= 5 && category === 'entertainment') return 'social'; // Weekend social spending
    if (hour >= 22 && category === 'shopping') return 'boredom'; // Late night shopping
    if (amount > 3000 && category === 'food') return 'celebration';
    if (category === 'shopping' && amount > 2000) return 'stress';
    
    return 'routine';
  }

  public analyzeSpendingPersonality(): SpendingPersonality {
    console.log('🎭 Analyzing spending personality...');
    
    const totalSpending = this.patterns.reduce((sum, p) => sum + p.amount, 0);
    const avgTransaction = totalSpending / this.patterns.length;
    
    // Analyze patterns
    const weekendSpending = this.patterns.filter(p => p.day_of_week === 0 || p.day_of_week === 6);
    const impulsiveSpending = this.patterns.filter(p => p.trigger === 'boredom' || p.trigger === 'stress');
    const socialSpending = this.patterns.filter(p => p.trigger === 'social');
    const stressSpending = this.patterns.filter(p => p.mood === 'stressed');
    
    const weekendRatio = weekendSpending.length / this.patterns.length;
    const impulsiveRatio = impulsiveSpending.length / this.patterns.length;
    const socialRatio = socialSpending.length / this.patterns.length;
    const stressRatio = stressSpending.length / this.patterns.length;
    
    // Determine personality type
    let type: SpendingPersonality['type'] = 'balanced';
    let traits: string[] = [];
    let strengths: string[] = [];
    let weaknesses: string[] = [];
    let recommendations: string[] = [];
    
    if (avgTransaction < 500 && impulsiveRatio < 0.2) {
      type = 'conservative';
      traits = ['Careful with money', 'Plans purchases', 'Avoids impulse buying'];
      strengths = ['Good at saving', 'Rarely overspends', 'Budget-conscious'];
      weaknesses = ['May miss good opportunities', 'Could be too restrictive'];
      recommendations = [
        'Consider setting aside a small "fun money" budget',
        'Explore investment opportunities for your savings',
        'Reward yourself occasionally for good financial habits'
      ];
    } else if (impulsiveRatio > 0.4 || avgTransaction > 2000) {
      type = 'impulsive';
      traits = ['Quick decision maker', 'Enjoys shopping', 'Values experiences'];
      strengths = ['Enjoys life', 'Not overly restrictive', 'Adaptable'];
      weaknesses = ['Prone to overspending', 'May lack long-term planning'];
      recommendations = [
        'Implement a 24-hour waiting period for large purchases',
        'Set up automatic savings to pay yourself first',
        'Use spending alerts and budgets to stay on track'
      ];
    } else if (socialRatio > 0.3) {
      type = 'social_spender';
      traits = ['Values relationships', 'Enjoys group activities', 'Generous with others'];
      strengths = ['Good social connections', 'Enjoys experiences', 'Generous nature'];
      weaknesses = ['May overspend on social activities', 'Peer pressure sensitive'];
      recommendations = [
        'Set a monthly social budget and stick to it',
        'Suggest budget-friendly activities to friends',
        'Track social spending separately'
      ];
    } else if (stressRatio > 0.25) {
      type = 'stress_spender';
      traits = ['Uses shopping for emotional relief', 'Spending varies with mood', 'May shop when upset'];
      strengths = ['Self-aware of emotions', 'Seeks comfort', 'Responsive to feelings'];
      weaknesses = ['Emotional spending can derail budgets', 'May regret purchases later'];
      recommendations = [
        'Find alternative stress relief activities',
        'Implement a cooling-off period when stressed',
        'Track mood alongside spending to identify patterns'
      ];
    }
    
    const confidence = Math.min(0.95, 0.6 + (this.patterns.length / 100) * 0.3);
    
    return {
      type,
      traits,
      strengths,
      weaknesses,
      recommendations,
      confidence,
    };
  }

  public generateBehavioralInsights(): BehavioralInsight[] {
    console.log('💡 Generating behavioral insights...');
    const insights: BehavioralInsight[] = [];
    const now = new Date();
    const currentDay = now.getDay();
    const currentHour = now.getHours();
    
    // Weekend overspending pattern
    const weekendSpending = this.patterns.filter(p => p.day_of_week === 0 || p.day_of_week === 6);
    const weekdaySpending = this.patterns.filter(p => p.day_of_week >= 1 && p.day_of_week <= 5);
    
    if (weekendSpending.length > 0 && weekdaySpending.length > 0) {
      const weekendAvg = weekendSpending.reduce((sum, p) => sum + p.amount, 0) / weekendSpending.length;
      const weekdayAvg = weekdaySpending.reduce((sum, p) => sum + p.amount, 0) / weekdaySpending.length;
      
      if (weekendAvg > weekdayAvg * 1.5 && (currentDay === 0 || currentDay === 6)) {
        insights.push({
          id: `weekend-alert-${Date.now()}`,
          type: 'pattern_alert',
          title: 'Weekend Spending Alert! 🚨',
          message: `You typically spend ₹${Math.round(weekendAvg)} on weekends vs ₹${Math.round(weekdayAvg)} on weekdays. Consider budgeting ₹${Math.round(weekdayAvg * 1.2)} for today.`,
          severity: 'medium',
          suggested_action: 'Set a weekend spending limit',
          confidence_score: 0.8,
          created_at: now.toISOString(),
        });
      }
    }
    
    // Late night shopping pattern
    const lateNightSpending = this.patterns.filter(p => p.hour_of_day >= 22 || p.hour_of_day <= 2);
    if (lateNightSpending.length > 3 && currentHour >= 22) {
      const avgLateNight = lateNightSpending.reduce((sum, p) => sum + p.amount, 0) / lateNightSpending.length;
      
      insights.push({
        id: `late-night-alert-${Date.now()}`,
        type: 'impulse_warning',
        title: 'Late Night Shopping Alert! 🌙',
        message: `You've made ${lateNightSpending.length} late-night purchases averaging ₹${Math.round(avgLateNight)}. Consider waiting until tomorrow for non-essential purchases.`,
        severity: 'medium',
        suggested_action: 'Sleep on it before buying',
        confidence_score: 0.75,
        created_at: now.toISOString(),
      });
    }
    
    // Stress spending pattern
    const stressSpending = this.patterns.filter(p => p.mood === 'stressed' || p.trigger === 'stress');
    if (stressSpending.length > 2) {
      const avgStressSpend = stressSpending.reduce((sum, p) => sum + p.amount, 0) / stressSpending.length;
      
      insights.push({
        id: `stress-spending-${Date.now()}`,
        type: 'emotional_spending',
        title: 'Stress Spending Pattern Detected 😰',
        message: `You've spent an average of ₹${Math.round(avgStressSpend)} during stressful times. Try deep breathing, a walk, or calling a friend instead.`,
        severity: 'high',
        category: 'shopping',
        suggested_action: 'Find alternative stress relief',
        confidence_score: 0.7,
        created_at: now.toISOString(),
      });
    }
    
    // Category concentration warning
    const categorySpending = this.patterns.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + p.amount;
      return acc;
    }, {} as Record<string, number>);
    
    const totalSpending = Object.values(categorySpending).reduce((sum, amount) => sum + amount, 0);
    Object.entries(categorySpending).forEach(([category, amount]) => {
      const percentage = (amount / totalSpending) * 100;
      if (percentage > 40) {
        insights.push({
          id: `category-concentration-${category}`,
          type: 'pattern_alert',
          title: `High ${category} spending detected! 📊`,
          message: `${percentage.toFixed(1)}% of your spending is on ${category} (₹${amount.toLocaleString('en-IN')}). Consider diversifying your expenses.`,
          severity: 'medium',
          category,
          suggested_action: 'Review and balance spending categories',
          confidence_score: 0.9,
          created_at: now.toISOString(),
        });
      }
    });
    
    // Positive reinforcement
    const recentTransactions = this.patterns.filter(p => {
      const txDate = new Date();
      txDate.setDate(txDate.getDate() - 7);
      return new Date(p.day_of_week) >= txDate;
    });
    
    if (recentTransactions.length > 0) {
      const recentAvg = recentTransactions.reduce((sum, p) => sum + p.amount, 0) / recentTransactions.length;
      const overallAvg = this.patterns.reduce((sum, p) => sum + p.amount, 0) / this.patterns.length;
      
      if (recentAvg < overallAvg * 0.8) {
        insights.push({
          id: `positive-trend-${Date.now()}`,
          type: 'achievement',
          title: 'Great Progress! 🎉',
          message: `Your spending this week is ₹${Math.round(overallAvg - recentAvg)} lower than usual. Keep up the excellent work!`,
          severity: 'low',
          suggested_action: 'Reward yourself (within budget)',
          confidence_score: 0.85,
          created_at: now.toISOString(),
        });
      }
    }
    
    return insights.slice(0, 5); // Limit to top 5 insights
  }

  public getAchievements(): Achievement[] {
    const achievements: Achievement[] = [
      {
        id: 'first-budget',
        name: 'Budget Beginner',
        description: 'Created your first monthly budget',
        icon: '🎯',
        category: 'budgeting',
        criteria: { budgets_created: 1 },
        reward_points: 100,
      },
      {
        id: 'week-streak',
        name: 'Weekly Warrior',
        description: 'Tracked expenses for 7 consecutive days',
        icon: '🔥',
        category: 'consistency',
        criteria: { consecutive_days: 7 },
        reward_points: 150,
      },
      {
        id: 'savings-milestone',
        name: 'Savings Superstar',
        description: 'Saved ₹10,000 in a single month',
        icon: '⭐',
        category: 'savings',
        criteria: { monthly_savings: 10000 },
        reward_points: 300,
      },
      {
        id: 'impulse-control',
        name: 'Impulse Controller',
        description: 'Went 30 days without impulse purchases',
        icon: '🧘',
        category: 'improvement',
        criteria: { no_impulse_days: 30 },
        reward_points: 250,
      },
      {
        id: 'category-master',
        name: 'Category Master',
        description: 'Stayed within budget for all categories this month',
        icon: '🏆',
        category: 'budgeting',
        criteria: { all_categories_on_budget: true },
        reward_points: 400,
      },
      {
        id: 'social-saver',
        name: 'Social Saver',
        description: 'Reduced social spending by 20% this month',
        icon: '👥',
        category: 'improvement',
        criteria: { social_spending_reduction: 20 },
        reward_points: 200,
      },
      {
        id: 'weekend-warrior',
        name: 'Weekend Warrior',
        description: 'Controlled weekend spending for 4 consecutive weekends',
        icon: '🛡️',
        category: 'improvement',
        criteria: { controlled_weekends: 4 },
        reward_points: 180,
      },
      {
        id: 'milestone-10k',
        name: '10K Club',
        description: 'Total savings reached ₹10,000',
        icon: '💎',
        category: 'milestone',
        criteria: { total_savings: 10000 },
        reward_points: 500,
      },
    ];

    // Calculate progress for each achievement
    return achievements.map(achievement => {
      const progress = this.calculateAchievementProgress(achievement);
      return {
        ...achievement,
        progress: progress.current,
        total_required: progress.total,
        unlocked_at: progress.current >= progress.total ? new Date().toISOString() : undefined,
      };
    });
  }

  private calculateAchievementProgress(achievement: Achievement): { current: number; total: number } {
    const criteria = achievement.criteria;
    
    switch (achievement.id) {
      case 'week-streak':
        // This would need to be tracked in user preferences/state
        return { current: Math.min(this.patterns.length, 7), total: 7 };
      
      case 'savings-milestone':
        // Calculate monthly savings (income - expenses)
        const monthlyIncome = this.transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
        const monthlyExpenses = this.transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0);
        const monthlySavings = monthlyIncome - monthlyExpenses;
        return { current: Math.max(0, monthlySavings), total: criteria.monthly_savings };
      
      case 'impulse-control':
        const impulseTransactions = this.patterns.filter(p => p.trigger === 'boredom' || p.trigger === 'stress');
        const daysSinceLastImpulse = impulseTransactions.length > 0 ? 
          Math.floor((Date.now() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 30;
        return { current: Math.min(daysSinceLastImpulse, 30), total: 30 };
      
      case 'milestone-10k':
        const totalSavings = this.transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
        return { current: totalSavings, total: criteria.total_savings };
      
      default:
        return { current: 0, total: 1 };
    }
  }

  // Static method to create coach from user data
  static async createFromUserData(userId: string): Promise<BehavioralAICoach | null> {
    try {
      console.log('🔍 Creating behavioral AI coach for user:', userId);
      
      const { data: transactions, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .gte('transaction_date', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]) // Last 90 days
        .order('transaction_date', { ascending: false });

      if (error) {
        console.error('❌ Error fetching transactions for behavioral analysis:', error);
        return null;
      }
      
      if (!transactions || transactions.length < 10) {
        console.log('❌ Insufficient transaction data for behavioral analysis:', transactions?.length || 0);
        return null;
      }

      console.log('✅ Creating coach with', transactions.length, 'transactions');
      return new BehavioralAICoach(userId, transactions);
    } catch (error) {
      console.error('❌ Error creating behavioral AI coach:', error);
      return null;
    }
  }
}

// Utility functions for behavioral analysis
export const getSpendingTriggerAdvice = (trigger: SpendingPattern['trigger']): string => {
  const advice = {
    social: 'Set a monthly social budget and suggest budget-friendly activities to friends.',
    boredom: 'Find free activities like reading, walking, or calling a friend when bored.',
    celebration: 'Plan celebrations in advance and set a budget for special occasions.',
    stress: 'Try meditation, exercise, or talking to someone instead of shopping when stressed.',
    routine: 'Review your routine expenses to see if there are areas to optimize.',
  };
  
  return advice[trigger] || 'Track your spending triggers to better understand your habits.';
};

export const getMoodBasedAdvice = (mood: SpendingPattern['mood']): string => {
  const advice = {
    happy: 'Great mood! Consider putting some money towards your savings goals.',
    sad: 'Feeling down? Try free mood boosters like music, nature, or friends.',
    stressed: 'Stress spending is common. Take deep breaths and wait before purchasing.',
    excited: 'Channel that excitement into achieving your financial goals!',
    neutral: 'Perfect time for rational financial decisions and planning.',
  };
  
  return advice[mood] || 'Be mindful of how your emotions affect your spending.';
};