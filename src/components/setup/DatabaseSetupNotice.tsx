import { motion } from 'framer-motion';
import { Database, ExternalLink, Copy, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { toast } from 'sonner';

export default function DatabaseSetupNotice() {
  const [copied, setCopied] = useState(false);

  const handleCopySQL = async () => {
    try {
      const response = await fetch('/database_setup.sql');
      const sql = await response.text();
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      toast.success('SQL copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy SQL. Please copy from database_setup.sql file.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <Card className="glass-card border-yellow-500/30 bg-yellow-500/10 p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-6">
          <Database className="w-8 h-8 text-yellow-400" />
        </div>
        
        <h2 className="text-2xl font-display font-bold mb-4">Database Setup Required</h2>
        
        <p className="text-muted-foreground mb-6 leading-relaxed">
          To use the new <strong>Financial Challenges</strong> and <strong>AI Predictions</strong> features, 
          you need to run a database migration in your Supabase dashboard.
        </p>

        <div className="space-y-4 mb-6">
          <Badge variant="outline" className="text-sm">
            New Features: Challenges • Communities • AI Predictions
          </Badge>
        </div>

        <div className="bg-muted/30 rounded-lg p-4 mb-6 text-left">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">1</span>
            Open Supabase Dashboard
          </h3>
          <p className="text-sm text-muted-foreground mb-3">
            Go to your Supabase project → SQL Editor
          </p>
          
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">2</span>
            Run Database Setup
          </h3>
          <p className="text-sm text-muted-foreground mb-3">
            Copy and run the SQL from <code className="bg-muted px-2 py-1 rounded">database_setup.sql</code>
          </p>
          
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">3</span>
            Refresh the App
          </h3>
          <p className="text-sm text-muted-foreground">
            Reload this page to start using the new features
          </p>
        </div>

        <div className="flex gap-3 justify-center">
          <Button
            onClick={handleCopySQL}
            variant="outline"
            className="gap-2"
          >
            {copied ? (
              <>
                <CheckCircle className="w-4 h-4 text-green-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy SQL
              </>
            )}
          </Button>
          
          <Button
            onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
            className="bg-gradient-primary gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            Open Supabase
          </Button>
        </div>

        <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
          <p className="text-sm text-blue-300">
            💡 <strong>Tip:</strong> After running the SQL, you'll be able to create challenges, 
            join communities, and get AI-powered spending predictions!
          </p>
        </div>
      </Card>
    </motion.div>
  );
}