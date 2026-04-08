import { motion } from 'framer-motion';
import { Trophy, Users, Brain, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';

export default function FeatureShowcase() {
  const features = [
    {
      icon: Trophy,
      title: 'Financial Challenges',
      description: 'Join 30-day no-spend challenges and compete with friends',
      href: '/challenges',
      color: 'bg-yellow-500/20 text-yellow-400',
      badge: 'New',
    },
    {
      icon: Users,
      title: 'Communities',
      description: 'Connect with like-minded people and achieve goals together',
      href: '/communities',
      color: 'bg-blue-500/20 text-blue-400',
      badge: 'New',
    },
    {
      icon: Brain,
      title: 'AI Predictions',
      description: 'Get smart insights about your future spending patterns',
      href: '/?tab=predictions',
      color: 'bg-purple-500/20 text-purple-400',
      badge: 'AI',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-lg">New Features</h3>
        <Badge variant="outline" className="text-xs">
          <TrendingUp className="w-3 h-3 mr-1" />
          Latest
        </Badge>
      </div>
      
      <div className="grid gap-3">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-card border-white/10 p-4 hover:border-primary/30 transition-all group">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${feature.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-sm">{feature.title}</h4>
                      <Badge variant="secondary" className="text-xs">
                        {feature.badge}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground text-xs leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
                
                <Link to={feature.href}>
                  <Button 
                    size="sm" 
                    className="w-full bg-gradient-primary hover:opacity-90 text-xs"
                  >
                    Explore Now
                  </Button>
                </Link>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}