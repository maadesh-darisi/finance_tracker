import { motion } from 'framer-motion';
import { TrendingUp, AlertTriangle, Info, CheckCircle, Brain, Calendar } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PredictionInsight } from '@/hooks/usePredictions';

interface PredictionCardProps extends PredictionInsight {
  delay?: number;
}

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

export default function PredictionCard({
  type,
  title,
  message,
  amount,
  category,
  confidence,
  delay = 0,
}: PredictionCardProps) {
  const Icon = insightIcons[type];
  const confidencePercentage = Math.round(confidence * 100);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
    >
      <Card className={`p-4 border-2 ${insightColors[type]} hover:scale-[1.02] transition-all`}>
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-lg bg-background/50 flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-5 h-5 ${iconColors[type]}`} />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium text-sm">{title}</h3>
              <Badge variant="outline" className="text-xs">
                {confidencePercentage}% confidence
              </Badge>
            </div>
            
            <p className="text-muted-foreground text-sm mb-3 leading-relaxed">
              {message}
            </p>
            
            <div className="flex items-center justify-between">
              {category && (
                <Badge variant="secondary" className="text-xs capitalize">
                  {category}
                </Badge>
              )}
              
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Brain className="w-3 h-3" />
                <span>AI Prediction</span>
              </div>
            </div>
            
            {confidence > 0 && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Confidence Level</span>
                  <span className="font-medium">{confidencePercentage}%</span>
                </div>
                <Progress value={confidencePercentage} className="h-1" />
              </div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}