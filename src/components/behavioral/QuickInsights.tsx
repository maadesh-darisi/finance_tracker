import { motion } from 'framer-motion';
import { Brain, AlertTriangle, TrendingUp, Trophy, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useBehavioralCoach } from '@/hooks/useBehavioralCoach';

const insightIcons = {
  impulse_warning: AlertTriangle,
  emotional_spending: Brain,
  pattern_alert: TrendingUp,
  achievement: Trophy,
  suggestion: Brain,
};

const iconColors = {
  impulse_warning: 'text-red-400',
  emotional_spending: 'text-purple-400',
  pattern_alert: 'text-yellow-400',
  achievement: 'text-green-400',
  suggestion: 'text-blue-400',
};

export default function QuickInsights() {
  const { insights, dismissInsight, hasInsights, getPersonalityInsights } = useBehavioralCoach();
  const personalityInsights = getPersonalityInsights();
  
  // Show top 2 insights + personality insight
  const topInsights = insights.slice(0, 2);
  const showPersonality = personalityInsights.length > 0 && topInsights.length < 2;

  if (!hasInsights && personalityInsights.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Brain className="w-5 h-5 text-purple-400" />
        <h3 className="font-display font-semibold">AI Coach Insights</h3>
      </div>
      
      <div className="space-y-3">
        {/* Behavioral Insights */}
        {topInsights.map((insight, index) => {
          const Icon = insightIcons[insight.type];
          
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-card border-white/10 p-4 hover:border-purple-500/30 transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-8 h-8 rounded-lg bg-background/50 flex items-center justify-center flex-shrink-0">
                      <Icon className={`w-4 h-4 ${iconColors[insight.type]}`} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm">{insight.title}</h4>
                        <Badge variant="outline" className="text-xs">
                          {Math.round(insight.confidence_score * 100)}%
                        </Badge>
                      </div>
                      
                      <p className="text-muted-foreground text-xs leading-relaxed">
                        {insight.message.length > 120 
                          ? `${insight.message.substring(0, 120)}...` 
                          : insight.message
                        }
                      </p>
                      
                      {insight.suggested_action && (
                        <p className="text-xs text-purple-400 mt-2">
                          💡 {insight.suggested_action}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <Button
                    onClick={() => dismissInsight(insight.id)}
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-60 hover:opacity-100"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
        
        {/* Personality Insight */}
        {showPersonality && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: topInsights.length * 0.1 }}
          >
            <Card className="glass-card border-white/10 p-4 border-2 border-purple-500/20 bg-purple-500/5">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <Brain className="w-4 h-4 text-purple-400" />
                </div>
                
                <div className="flex-1">
                  <h4 className="font-medium text-sm mb-1">Your Spending Personality</h4>
                  <p className="text-muted-foreground text-xs">
                    {personalityInsights[0]}
                  </p>
                  {personalityInsights[1] && (
                    <p className="text-xs text-purple-400 mt-2">
                      💡 {personalityInsights[1]}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}