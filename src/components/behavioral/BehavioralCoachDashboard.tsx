import { motion } from 'framer-motion';
import { Brain, Trophy, Target, TrendingUp, AlertTriangle, CheckCircle, Info, X, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useBehavioralCoach } from '@/hooks/useBehavioralCoach';
import { BehavioralInsight, Achievement, SpendingPersonality } from '@/lib/behavioral-ai-coach';

const insightIcons = {
  impulse_warning: AlertTriangle,
  emotional_spending: Brain,
  pattern_alert: TrendingUp,
  achievement: Trophy,
  suggestion: Info,
};

const insightColors = {
  impulse_warning: 'border-red-500/30 bg-red-500/10',
  emotional_spending: 'border-purple-500/30 bg-purple-500/10',
  pattern_alert: 'border-yellow-500/30 bg-yellow-500/10',
  achievement: 'border-green-500/30 bg-green-500/10',
  suggestion: 'border-blue-500/30 bg-blue-500/10',
};

const iconColors = {
  impulse_warning: 'text-red-400',
  emotional_spending: 'text-purple-400',
  pattern_alert: 'text-yellow-400',
  achievement: 'text-green-400',
  suggestion: 'text-blue-400',
};

const severityColors = {
  low: 'bg-green-500',
  medium: 'bg-yellow-500',
  high: 'bg-red-500',
};

const personalityEmojis = {
  conservative: '🛡️',
  balanced: '⚖️',
  impulsive: '⚡',
  social_spender: '👥',
  stress_spender: '😰',
};

const achievementCategoryColors = {
  savings: 'bg-green-500/20 text-green-400',
  budgeting: 'bg-blue-500/20 text-blue-400',
  consistency: 'bg-purple-500/20 text-purple-400',
  improvement: 'bg-orange-500/20 text-orange-400',
  milestone: 'bg-yellow-500/20 text-yellow-400',
};

export default function BehavioralCoachDashboard() {
  const {
    insights,
    achievements,
    personality,
    loading,
    refreshInsights,
    dismissInsight,
    getUnlockedAchievements,
    getProgressAchievements,
    getTotalPoints,
    getPersonalityInsights,
    hasInsights,
    hasPersonality,
  } = useBehavioralCoach();

  const unlockedAchievements = getUnlockedAchievements();
  const progressAchievements = getProgressAchievements();
  const totalPoints = getTotalPoints();
  const personalityInsights = getPersonalityInsights();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center glow-accent">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold">AI Behavioral Coach</h2>
            <p className="text-muted-foreground">
              Understand your spending psychology and build better habits
            </p>
          </div>
        </div>
        
        <Button onClick={refreshInsights} variant="outline" size="sm" className="gap-2">
          <Zap className="w-4 h-4" />
          Refresh Insights
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
              <Brain className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Insights</p>
              <p className="text-2xl font-bold">{insights.length}</p>
            </div>
          </div>
        </Card>
        
        <Card className="glass-card border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
              <Trophy className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Achievements</p>
              <p className="text-2xl font-bold">{unlockedAchievements.length}</p>
            </div>
          </div>
        </Card>
        
        <Card className="glass-card border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center">
              <Zap className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Reward Points</p>
              <p className="text-2xl font-bold">{totalPoints}</p>
            </div>
          </div>
        </Card>
        
        <Card className="glass-card border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <Target className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Personality</p>
              <p className="text-lg font-bold capitalize">
                {personality ? `${personalityEmojis[personality.type]} ${personality.type.replace('_', ' ')}` : 'Analyzing...'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="insights" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-muted/50">
          <TabsTrigger value="insights">Smart Insights</TabsTrigger>
          <TabsTrigger value="personality">Personality</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="insights" className="space-y-6">
          {/* Current Insights */}
          {hasInsights ? (
            <div className="space-y-4">
              <h3 className="font-display font-semibold text-lg">Current Insights</h3>
              {insights.map((insight, index) => {
                const Icon = insightIcons[insight.type];
                
                return (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className={`p-4 border-2 ${insightColors[insight.type]} hover:scale-[1.02] transition-all`}>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="w-10 h-10 rounded-lg bg-background/50 flex items-center justify-center flex-shrink-0">
                            <Icon className={`w-5 h-5 ${iconColors[insight.type]}`} />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-medium text-sm">{insight.title}</h3>
                              <div className={`w-2 h-2 rounded-full ${severityColors[insight.severity]}`} />
                              <Badge variant="outline" className="text-xs">
                                {Math.round(insight.confidence_score * 100)}% confidence
                              </Badge>
                            </div>
                            
                            <p className="text-muted-foreground text-sm mb-3 leading-relaxed">
                              {insight.message}
                            </p>
                            
                            {insight.suggested_action && (
                              <div className="flex items-center gap-2 text-xs">
                                <Target className="w-3 h-3" />
                                <span className="font-medium">Suggested Action:</span>
                                <span className="text-muted-foreground">{insight.suggested_action}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <Button
                          onClick={() => dismissInsight(insight.id)}
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <Card className="glass-card border-white/10 p-12 text-center">
              <Brain className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-display font-semibold text-lg mb-2">No Insights Yet</h3>
              <p className="text-muted-foreground mb-4">
                Add more transactions to get personalized behavioral insights and spending pattern analysis.
              </p>
              <Button onClick={refreshInsights} className="bg-gradient-primary">
                Analyze My Spending
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="personality" className="space-y-6">
          {hasPersonality && personality ? (
            <div className="space-y-6">
              {/* Personality Overview */}
              <Card className="glass-card border-white/10 p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="text-6xl">
                    {personalityEmojis[personality.type]}
                  </div>
                  <div>
                    <h3 className="text-2xl font-display font-bold capitalize">
                      {personality.type.replace('_', ' ')} Spender
                    </h3>
                    <p className="text-muted-foreground">
                      Confidence: {Math.round(personality.confidence * 100)}%
                    </p>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3 text-green-400">Strengths</h4>
                    <ul className="space-y-2">
                      {personality.strengths.map((strength, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-3 text-yellow-400">Areas to Watch</h4>
                    <ul className="space-y-2">
                      {personality.weaknesses.map((weakness, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm">
                          <AlertTriangle className="w-4 h-4 text-yellow-400" />
                          {weakness}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-3 text-blue-400">Recommendations</h4>
                    <ul className="space-y-2">
                      {personality.recommendations.slice(0, 3).map((rec, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm">
                          <Target className="w-4 h-4 text-blue-400" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
              
              {/* Personality Traits */}
              <Card className="glass-card border-white/10 p-6">
                <h4 className="font-semibold mb-4">Your Spending Traits</h4>
                <div className="flex flex-wrap gap-2">
                  {personality.traits.map((trait, index) => (
                    <Badge key={index} variant="secondary" className="text-sm">
                      {trait}
                    </Badge>
                  ))}
                </div>
              </Card>
            </div>
          ) : (
            <Card className="glass-card border-white/10 p-12 text-center">
              <Brain className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-display font-semibold text-lg mb-2">Analyzing Your Personality</h3>
              <p className="text-muted-foreground mb-4">
                We need more transaction data to analyze your spending personality. 
                Add at least 10 transactions to get insights.
              </p>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          {/* Unlocked Achievements */}
          {unlockedAchievements.length > 0 && (
            <div>
              <h3 className="font-display font-semibold text-lg mb-4">Unlocked Achievements 🎉</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {unlockedAchievements.map((achievement, index) => (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="glass-card border-white/10 p-4 border-2 border-green-500/30 bg-green-500/5">
                      <div className="flex items-center gap-3">
                        <div className="text-3xl">{achievement.icon}</div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{achievement.name}</h4>
                          <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
                          <div className="flex items-center gap-2">
                            <Badge className={achievementCategoryColors[achievement.category]}>
                              {achievement.category}
                            </Badge>
                            <Badge variant="outline" className="text-yellow-400">
                              +{achievement.reward_points} points
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
          
          {/* Progress Achievements */}
          {progressAchievements.length > 0 && (
            <div>
              <h3 className="font-display font-semibold text-lg mb-4">In Progress</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {progressAchievements.map((achievement, index) => {
                  const progress = ((achievement.progress || 0) / (achievement.total_required || 1)) * 100;
                  
                  return (
                    <motion.div
                      key={achievement.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="glass-card border-white/10 p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="text-2xl opacity-60">{achievement.icon}</div>
                          <div className="flex-1">
                            <h4 className="font-semibold">{achievement.name}</h4>
                            <p className="text-sm text-muted-foreground">{achievement.description}</p>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>{achievement.progress}/{achievement.total_required}</span>
                          </div>
                          <Progress value={progress} className="h-2" />
                          <div className="flex items-center justify-between">
                            <Badge className={achievementCategoryColors[achievement.category]}>
                              {achievement.category}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {achievement.reward_points} points when unlocked
                            </span>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
          
          {/* Empty State */}
          {unlockedAchievements.length === 0 && progressAchievements.length === 0 && (
            <Card className="glass-card border-white/10 p-12 text-center">
              <Trophy className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-display font-semibold text-lg mb-2">Start Your Journey</h3>
              <p className="text-muted-foreground mb-4">
                Complete transactions and build good financial habits to unlock achievements and earn rewards!
              </p>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}