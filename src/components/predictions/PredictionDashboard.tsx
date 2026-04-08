import { motion } from 'framer-motion';
import { Brain, TrendingUp, Calendar, RefreshCw, AlertTriangle, Info, CheckCircle, Database } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AccuracyIndicator from './AccuracyIndicator';
import { usePredictions } from '@/hooks/usePredictions';
import { useTransactions } from '@/hooks/useTransactions';
import { MLPredictionEngine } from '@/lib/ml-engine';
import { generateDemoTransactions } from '@/lib/demo-data-generator';
import { toast } from 'sonner';
import { useState } from 'react';

const insightIcons = {
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle,
};

const insightColors = {
  warning: 'border-yellow-500/30 bg-yellow-500/10',
  info: 'border-blue-500/30 bg-blue-500/10',
  success: 'border-green-500/30 bg-green-500/10',
};

const iconColors = {
  warning: 'text-yellow-400',
  info: 'text-blue-400',
  success: 'text-green-400',
};

export default function PredictionDashboard() {
  const { predictions, insights, loading, refreshPredictions } = usePredictions();
  const { transactions } = useTransactions();
  const [demoMode, setDemoMode] = useState(false);
  const [demoPredictions, setDemoPredictions] = useState<any[]>([]);
  const [demoInsights, setDemoInsights] = useState<any[]>([]);

  const handleRefreshPredictions = async () => {
    toast.promise(refreshPredictions(), {
      loading: 'Generating new predictions...',
      success: 'Predictions updated! 🧠',
      error: 'Failed to generate predictions',
    });
  };

  const handleDemoMode = async () => {
    if (demoMode) {
      setDemoMode(false);
      setDemoPredictions([]);
      setDemoInsights([]);
      return;
    }

    try {
      // Generate demo transactions
      const demoTransactions = generateDemoTransactions(6);
      
      // Create ML engine with demo data
      const engine = new MLPredictionEngine(demoTransactions);
      const newPredictions = engine.generateAllPredictions();
      const newInsights = engine.generateInsights(newPredictions);
      
      setDemoPredictions(newPredictions);
      setDemoInsights(newInsights);
      setDemoMode(true);
      
      toast.success('Demo predictions generated! 🎯');
    } catch (error) {
      toast.error('Failed to generate demo predictions');
      console.error('Demo error:', error);
    }
  };

  // Use demo data if in demo mode, otherwise use real data
  const displayPredictions = demoMode ? demoPredictions : predictions;
  const displayInsights = demoMode ? demoInsights : insights;

  const totalPredicted = displayPredictions.reduce((sum, p) => sum + p.predicted_amount, 0);
  const avgConfidence = displayPredictions.length > 0 
    ? displayPredictions.reduce((sum, p) => sum + p.confidence_score, 0) / displayPredictions.length 
    : 0;
  const highConfidencePredictions = displayPredictions.filter(p => p.confidence_score > 0.7).length;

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
          <div className="w-12 h-12 rounded-xl bg-gradient-accent flex items-center justify-center glow-accent">
            <Brain className="w-6 h-6 text-accent-foreground" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold">AI Predictions</h2>
            <p className="text-muted-foreground">
              Smart insights based on your spending patterns
              {demoMode && <span className="text-yellow-400 ml-2">(Demo Mode)</span>}
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            onClick={handleDemoMode}
            variant={demoMode ? "default" : "outline"}
            size="sm"
            className="gap-2"
          >
            <Database className="w-4 h-4" />
            {demoMode ? 'Exit Demo' : 'Try Demo'}
          </Button>
          
          <Button
            onClick={handleRefreshPredictions}
            variant="outline"
            size="sm"
            className="gap-2"
            disabled={demoMode}
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Monthly Overview */}
      {totalPredicted > 0 && (
        <Card className="glass-card border-white/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              <h3 className="font-display font-semibold">This Month's Forecast</h3>
            </div>
            <Badge variant="outline">
              {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </Badge>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                ₹{totalPredicted.toLocaleString('en-IN')}
              </div>
              <div className="text-sm text-muted-foreground">Predicted Spending</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">
                {Math.round(avgConfidence * 100)}%
              </div>
              <div className="text-sm text-muted-foreground">Avg Confidence</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">
                {highConfidencePredictions}
              </div>
              <div className="text-sm text-muted-foreground">High Confidence</div>
            </div>
          </div>
        </Card>
      )}

      {/* Insights */}
      {displayInsights.length > 0 && (
        <div>
          <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Smart Insights
          </h3>
          <div className="space-y-3">
            {displayInsights.map((insight, index) => {
              const Icon = insightIcons[insight.type];
              const confidencePercentage = Math.round(insight.confidence * 100);
              
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`p-4 border-2 ${insightColors[insight.type]} hover:scale-[1.02] transition-all`}>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-background/50 flex items-center justify-center flex-shrink-0">
                        <Icon className={`w-5 h-5 ${iconColors[insight.type]}`} />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium text-sm">{insight.title}</h3>
                          <Badge variant="outline" className="text-xs">
                            {confidencePercentage}% confidence
                          </Badge>
                        </div>
                        
                        <p className="text-muted-foreground text-sm mb-3 leading-relaxed">
                          {insight.message}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          {insight.category && (
                            <Badge variant="secondary" className="text-xs capitalize">
                              {insight.category}
                            </Badge>
                          )}
                          
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Brain className="w-3 h-3" />
                            <span>AI Prediction</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Predictions */}
      {displayPredictions.length > 0 && (
        <div>
          <h3 className="font-display font-semibold text-lg mb-4">Category Predictions</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {displayPredictions.map((prediction, index) => (
              <motion.div
                key={prediction.category}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="glass-card border-white/10 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="capitalize">
                        {prediction.category}
                      </Badge>
                      <Badge 
                        variant={prediction.confidence_score > 0.7 ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {Math.round(prediction.confidence_score * 100)}%
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        ₹{prediction.predicted_amount.toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-muted-foreground">predicted</div>
                    </div>
                  </div>
                  
                  {prediction.factors && (
                    <div className="space-y-2">
                      <div className="text-xs text-muted-foreground">
                        Based on {prediction.factors.data_points} months of data
                        {prediction.factors.seasonal_factor !== 1 && (
                          <span> • {prediction.factors.seasonal_factor > 1 ? 'Higher' : 'Lower'} seasonal spending</span>
                        )}
                        {prediction.factors.accuracy_history && (
                          <span> • {Math.round(prediction.factors.accuracy_history * 100)}% historical accuracy</span>
                        )}
                      </div>
                      
                      {prediction.factors.recent_trend && (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-muted-foreground">Trend:</span>
                          <Badge 
                            variant={prediction.factors.recent_trend === 'increasing' ? 'destructive' : 
                                   prediction.factors.recent_trend === 'decreasing' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {prediction.factors.recent_trend}
                          </Badge>
                        </div>
                      )}
                      
                      <div className="text-xs text-muted-foreground">
                        Range: ₹{prediction.factors.prediction_range?.min.toLocaleString('en-IN')} - ₹{prediction.factors.prediction_range?.max.toLocaleString('en-IN')}
                        {prediction.factors.last_month_actual && (
                          <span> • Last month: ₹{prediction.factors.last_month_actual.toLocaleString('en-IN')}</span>
                        )}
                      </div>
                      
                      {prediction.factors.volatility_score && (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-muted-foreground">Volatility:</span>
                          <Badge 
                            variant={prediction.factors.volatility_score < 0.3 ? 'default' : 
                                   prediction.factors.volatility_score < 0.5 ? 'secondary' : 'destructive'}
                            className="text-xs"
                          >
                            {(prediction.factors.volatility_score * 100).toFixed(0)}%
                          </Badge>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Accuracy Dashboard */}
      {displayPredictions.length > 0 && (
        <div>
          <h3 className="font-display font-semibold text-lg mb-4">Prediction Accuracy</h3>
          <div className="grid gap-4 md:grid-cols-3">
            {displayPredictions.slice(0, 6).map((prediction, index) => (
              <AccuracyIndicator
                key={prediction.category}
                accuracy={prediction.factors.accuracy_history || 0.75}
                confidence={prediction.confidence_score}
                category={prediction.category}
                dataPoints={prediction.factors.data_points}
                volatility={prediction.factors.volatility_score}
                delay={index * 0.1}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {displayPredictions.length === 0 && displayInsights.length === 0 && !demoMode && (
        <Card className="glass-card border-white/10 p-12 text-center">
          <Brain className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="font-display font-semibold text-lg mb-2">No Predictions Yet</h3>
          <p className="text-muted-foreground mb-4">
            Add more transactions to get AI-powered spending predictions and insights. 
            We need at least 5 transactions to generate accurate predictions.
          </p>
          <div className="flex gap-2 justify-center">
            <Button onClick={handleDemoMode} className="bg-gradient-primary">
              Try Demo Mode
            </Button>
            <Button onClick={handleRefreshPredictions} variant="outline">
              Generate Predictions
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}