import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle, XCircle, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface AccuracyIndicatorProps {
  accuracy: number;
  confidence: number;
  category: string;
  dataPoints: number;
  volatility: number;
  delay?: number;
}

export default function AccuracyIndicator({
  accuracy,
  confidence,
  category,
  dataPoints,
  volatility,
  delay = 0,
}: AccuracyIndicatorProps) {
  const getAccuracyIcon = () => {
    if (accuracy >= 0.8) return CheckCircle;
    if (accuracy >= 0.6) return AlertCircle;
    return XCircle;
  };

  const getAccuracyColor = () => {
    if (accuracy >= 0.8) return 'text-green-400';
    if (accuracy >= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getAccuracyLabel = () => {
    if (accuracy >= 0.8) return 'High Accuracy';
    if (accuracy >= 0.6) return 'Moderate Accuracy';
    return 'Low Accuracy';
  };

  const getDataQualityScore = () => {
    let score = 0;
    
    // Data points factor (0-40 points)
    if (dataPoints >= 12) score += 40;
    else if (dataPoints >= 6) score += 30;
    else if (dataPoints >= 3) score += 20;
    else score += 10;
    
    // Volatility factor (0-30 points)
    if (volatility < 0.2) score += 30;
    else if (volatility < 0.4) score += 20;
    else if (volatility < 0.6) score += 10;
    
    // Confidence factor (0-30 points)
    score += confidence * 30;
    
    return Math.min(100, score);
  };

  const Icon = getAccuracyIcon();
  const accuracyPercentage = Math.round(accuracy * 100);
  const confidencePercentage = Math.round(confidence * 100);
  const dataQuality = getDataQualityScore();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
    >
      <Card className="glass-card border-white/10 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${getAccuracyColor()}`} />
            <span className="font-medium text-sm capitalize">{category}</span>
          </div>
          <Badge variant="outline" className="text-xs">
            {getAccuracyLabel()}
          </Badge>
        </div>

        <div className="space-y-3">
          {/* Accuracy Score */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">Historical Accuracy</span>
              <span className="font-medium">{accuracyPercentage}%</span>
            </div>
            <Progress value={accuracyPercentage} className="h-2" />
          </div>

          {/* Confidence Score */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">Prediction Confidence</span>
              <span className="font-medium">{confidencePercentage}%</span>
            </div>
            <Progress value={confidencePercentage} className="h-2" />
          </div>

          {/* Data Quality */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">Data Quality</span>
              <span className="font-medium">{Math.round(dataQuality)}%</span>
            </div>
            <Progress value={dataQuality} className="h-2" />
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <div>
              <span className="font-medium">{dataPoints}</span> months data
            </div>
            <div>
              <span className="font-medium">{Math.round(volatility * 100)}%</span> volatility
            </div>
          </div>

          {/* Reliability Indicator */}
          <div className="flex items-center gap-2 text-xs">
            <TrendingUp className="w-3 h-3" />
            <span className="text-muted-foreground">
              {accuracy >= 0.8 && confidence >= 0.7 ? 'Highly Reliable' :
               accuracy >= 0.6 && confidence >= 0.5 ? 'Moderately Reliable' :
               'Use with Caution'}
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}