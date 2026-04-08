import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useTransactions } from './useTransactions';
import { 
  BehavioralAICoach, 
  BehavioralInsight, 
  Achievement, 
  SpendingPersonality 
} from '@/lib/behavioral-ai-coach';

export function useBehavioralCoach() {
  const { user } = useAuth();
  const { transactions } = useTransactions();
  const [coach, setCoach] = useState<BehavioralAICoach | null>(null);
  const [insights, setInsights] = useState<BehavioralInsight[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [personality, setPersonality] = useState<SpendingPersonality | null>(null);
  const [loading, setLoading] = useState(true);

  const initializeCoach = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    console.log('🧠 Initializing Behavioral AI Coach...');

    try {
      // Use actual user transactions if available, otherwise try database
      let coachInstance: BehavioralAICoach | null = null;
      
      if (transactions.length >= 10) {
        console.log('✅ Using live transaction data for behavioral analysis');
        coachInstance = new BehavioralAICoach(user.id, transactions);
      } else {
        console.log('🔍 Fetching from database for behavioral analysis...');
        coachInstance = await BehavioralAICoach.createFromUserData(user.id);
      }

      if (!coachInstance) {
        console.log('❌ Insufficient data for behavioral analysis');
        setLoading(false);
        return;
      }

      setCoach(coachInstance);
      
      // Generate behavioral insights
      const behavioralInsights = coachInstance.generateBehavioralInsights();
      console.log('💡 Generated behavioral insights:', behavioralInsights);
      setInsights(behavioralInsights);
      
      // Analyze spending personality
      const spendingPersonality = coachInstance.analyzeSpendingPersonality();
      console.log('🎭 Analyzed spending personality:', spendingPersonality);
      setPersonality(spendingPersonality);
      
      // Get achievements
      const userAchievements = coachInstance.getAchievements();
      console.log('🏆 Generated achievements:', userAchievements);
      setAchievements(userAchievements);
      
    } catch (error) {
      console.error('❌ Error initializing behavioral coach:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshInsights = async () => {
    if (coach) {
      const newInsights = coach.generateBehavioralInsights();
      setInsights(newInsights);
    } else {
      await initializeCoach();
    }
  };

  const dismissInsight = (insightId: string) => {
    setInsights(prev => prev.filter(insight => insight.id !== insightId));
  };

  const markAchievementSeen = (achievementId: string) => {
    setAchievements(prev => 
      prev.map(achievement => 
        achievement.id === achievementId 
          ? { ...achievement, seen: true }
          : achievement
      )
    );
  };

  // Initialize when user or transactions change
  useEffect(() => {
    if (user) {
      console.log('🔄 Transactions updated, reinitializing behavioral coach...');
      initializeCoach();
    } else {
      setLoading(false);
    }
  }, [user, transactions.length]);

  // Get current insights based on time and context
  const getCurrentInsights = (): BehavioralInsight[] => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentDay = now.getDay();
    
    // Filter insights based on current context
    return insights.filter(insight => {
      // Show weekend alerts only on weekends
      if (insight.id.includes('weekend') && currentDay !== 0 && currentDay !== 6) {
        return false;
      }
      
      // Show late night alerts only during late hours
      if (insight.id.includes('late-night') && currentHour < 22) {
        return false;
      }
      
      return true;
    });
  };

  // Get unlocked achievements
  const getUnlockedAchievements = (): Achievement[] => {
    return achievements.filter(achievement => achievement.unlocked_at);
  };

  // Get progress towards next achievements
  const getProgressAchievements = (): Achievement[] => {
    return achievements
      .filter(achievement => !achievement.unlocked_at && (achievement.progress || 0) > 0)
      .sort((a, b) => ((b.progress || 0) / (b.total_required || 1)) - ((a.progress || 0) / (a.total_required || 1)));
  };

  // Calculate total reward points
  const getTotalPoints = (): number => {
    return getUnlockedAchievements().reduce((total, achievement) => total + achievement.reward_points, 0);
  };

  // Get spending personality insights
  const getPersonalityInsights = (): string[] => {
    if (!personality) return [];
    
    return [
      `You're a ${personality.type.replace('_', ' ')} spender`,
      ...personality.recommendations.slice(0, 2)
    ];
  };

  return {
    coach,
    insights: getCurrentInsights(),
    achievements,
    personality,
    loading,
    refreshInsights,
    dismissInsight,
    markAchievementSeen,
    getUnlockedAchievements,
    getProgressAchievements,
    getTotalPoints,
    getPersonalityInsights,
    // Utility functions
    hasInsights: insights.length > 0,
    hasAchievements: achievements.length > 0,
    hasPersonality: !!personality,
  };
}