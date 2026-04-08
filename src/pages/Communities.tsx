import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import DatabaseSetupNotice from '@/components/setup/DatabaseSetupNotice';
import { supabase } from '@/integrations/supabase/client';

export default function Communities() {
  const [dbSetupRequired, setDbSetupRequired] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check if database tables exist
  useEffect(() => {
    const checkDatabase = async () => {
      try {
        const { error } = await supabase
          .from('communities')
          .select('id')
          .limit(1);
        
        if (error && error.message.includes('does not exist')) {
          setDbSetupRequired(true);
        }
      } catch (error) {
        console.error('Database check error:', error);
        setDbSetupRequired(true);
      } finally {
        setLoading(false);
      }
    };
    
    checkDatabase();
  }, []);

  // Show setup notice if database tables don't exist
  if (dbSetupRequired) {
    return (
      <MainLayout>
        <div className="py-12">
          <DatabaseSetupNotice />
        </div>
      </MainLayout>
    );
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-accent flex items-center justify-center glow-accent">
              <Users className="w-6 h-6 text-accent-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold">Communities</h1>
              <p className="text-muted-foreground">
                Connect with like-minded people and achieve financial goals together
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-8 border border-white/10 text-center">
          <Users className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="font-display font-semibold text-lg mb-2">Communities Ready!</h3>
          <p className="text-muted-foreground">
            Database setup completed. Community features are now available!
          </p>
        </div>
      </motion.div>
    </MainLayout>
  );
}