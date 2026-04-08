import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { useTransactions } from './useTransactions';
import { MLPredictionEngine, PredictionResult, InsightResult } from '@/lib/ml-engine';

export interface ExpensePrediction {
  id: string;
  type: 'monthly_expense' | 'category_spending' | 'seasonal_trend' | 'cash_flow';
  category?: string;
  predicted_amount: number;
  confidence_score: number;
  prediction_date: string;
  target_month?: number;
  target_year?: number;
  factors: any;
  actual_amount?: number;
  accuracy_score?: number;
}

export interface PredictionInsight {
  type: 'warning' | 'info' | 'success';
  title: string;
  message: string;
  amount?: number;
  category?: string;
  confidence: number;
}

export function usePredictions() {
  const { user } = useAuth();
  const { transactions } = useTransactions();
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [insights, setInsights] = useState<InsightResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [mlEngine, setMlEngine] = useState<MLPredictionEngine | null>(null);

  const initializeMLEngine = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    console.log('🚀 Initializing ML Engine with', transactions.length, 'transactions');

    try {
      // Use actual user transactions if available, otherwise try database
      let engine: MLPredictionEngine | null = null;
      
      if (transactions.length >= 5) {
        console.log('✅ Using live transaction data');
        engine = new MLPredictionEngine(transactions);
      } else {
        console.log('🔍 Fetching from database...');
        engine = await MLPredictionEngine.createFromUserTransactions(user.id);
      }

      if (!engine) {
        console.log('❌ No sufficient data for predictions');
        setLoading(false);
        return;
      }

      setMlEngine(engine);
      
      // Generate predictions
      const newPredictions = engine.generateAllPredictions();
      console.log('📊 Generated predictions:', newPredictions);
      setPredictions(newPredictions);
      
      // Generate insights
      const newInsights = engine.generateInsights(newPredictions);
      console.log('💡 Generated insights:', newInsights);
      setInsights(newInsights);
      
      // Save predictions to database if tables exist
      await savePredictionsToDatabase(newPredictions);
      
    } catch (error) {
      console.error('❌ Error initializing ML engine:', error);
    } finally {
      setLoading(false);
    }
  };

  const savePredictionsToDatabase = async (predictions: PredictionResult[]) => {
    if (!user) return;

    try {
      // Check if table exists first
      const { error: tableError } = await supabase
        .from('expense_predictions')
        .select('id')
        .limit(1);
      
      if (tableError && tableError.message.includes('does not exist')) {
        console.log('Predictions table not found - skipping database save');
        return;
      }

      const currentDate = new Date();
      const currentMonth = currentDate.getMonth() + 1;
      const currentYear = currentDate.getFullYear();

      // Delete existing predictions for current month
      await supabase
        .from('expense_predictions')
        .delete()
        .eq('user_id', user.id)
        .eq('target_month', currentMonth)
        .eq('target_year', currentYear);

      // Insert new predictions
      const dbPredictions = predictions.map(pred => ({
        user_id: user.id,
        type: 'category_spending' as const,
        category: pred.category,
        predicted_amount: pred.predicted_amount,
        confidence_score: pred.confidence_score,
        prediction_date: currentDate.toISOString().split('T')[0],
        target_month: currentMonth,
        target_year: currentYear,
        factors: pred.factors,
      }));

      const { error } = await supabase
        .from('expense_predictions')
        .insert(dbPredictions);

      if (error) {
        console.error('Error saving predictions:', error);
      }
    } catch (error) {
      console.error('Error in savePredictionsToDatabase:', error);
    }
  };

  const fetchStoredPredictions = async () => {
    if (!user) return;

    try {
      const { error: tableError } = await supabase
        .from('expense_predictions')
        .select('id')
        .limit(1);
      
      if (tableError && tableError.message.includes('does not exist')) {
        console.log('Predictions table not found - using live predictions only');
        return;
      }

      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      const { data, error } = await supabase
        .from('expense_predictions')
        .select('*')
        .eq('user_id', user.id)
        .eq('target_month', currentMonth)
        .eq('target_year', currentYear)
        .order('predicted_amount', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        // Convert database predictions to PredictionResult format
        const dbPredictions: PredictionResult[] = data.map(pred => ({
          category: pred.category || 'other',
          predicted_amount: pred.predicted_amount,
          confidence_score: pred.confidence_score,
          factors: pred.factors || {},
        }));
        
        setPredictions(dbPredictions);
      }
    } catch (error) {
      console.error('Error fetching stored predictions:', error);
    }
  };

  const generatePredictions = async () => {
    if (!user) return;
    
    setLoading(true);
    await initializeMLEngine();
  };

  const refreshPredictions = async () => {
    if (mlEngine) {
      const newPredictions = mlEngine.generateAllPredictions();
      const newInsights = mlEngine.generateInsights(newPredictions);
      
      setPredictions(newPredictions);
      setInsights(newInsights);
      
      await savePredictionsToDatabase(newPredictions);
    } else {
      await initializeMLEngine();
    }
  };

  // Initialize when user or transactions change
  useEffect(() => {
    if (user) {
      console.log('🔄 Transactions updated, reinitializing ML engine...');
      // Always try to fetch stored predictions first
      fetchStoredPredictions().then(() => {
        // Then initialize ML engine for fresh predictions
        initializeMLEngine();
      });
    } else {
      setLoading(false);
    }
  }, [user, transactions.length, JSON.stringify(transactions.slice(0, 5).map(t => ({ id: t.id, amount: t.amount, category: t.category })))]);

  return {
    predictions,
    insights,
    loading,
    mlEngine,
    generatePredictions,
    refreshPredictions,
    refetch: fetchStoredPredictions,
  };
}