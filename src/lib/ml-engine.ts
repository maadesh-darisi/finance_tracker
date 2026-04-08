import { supabase } from '@/integrations/supabase/client';

export interface Transaction {
  id: string;
  account_id: string;
  amount: number;
  category: 'food' | 'transport' | 'shopping' | 'bills' | 'entertainment' | 'health' | 'education' | 'income' | 'investment' | 'transfer' | 'other';
  description?: string;
  merchant?: string;
  transaction_date: string;
  is_recurring: boolean;
  is_flagged: boolean;
  created_at: string;
}

export interface PredictionResult {
  category: string;
  predicted_amount: number;
  confidence_score: number;
  factors: {
    historical_average: number;
    trend_factor: number;
    seasonal_factor: number;
    volatility_score: number;
    data_points: number;
    recent_trend: 'increasing' | 'decreasing' | 'stable';
    monthly_breakdown: MonthlySpending[];
    last_month_actual?: number;
    prediction_range: { min: number; max: number };
    transaction_count: number;
  };
}

export interface InsightResult {
  type: 'warning' | 'info' | 'success';
  title: string;
  message: string;
  category?: string;
  confidence: number;
  predicted_amount?: number;
  supporting_data?: any;
}

interface MonthlySpending {
  month: string;
  amount: number;
  transaction_count: number;
  average_per_transaction: number;
}

export class MLPredictionEngine {
  private transactions: Transaction[] = [];
  private monthlySpendingByCategory: Map<string, MonthlySpending[]> = new Map();
  
  constructor(transactions: Transaction[]) {
    this.transactions = transactions;
    this.analyzeSpendingPatterns();
  }

  private analyzeSpendingPatterns() {
    console.log('🔍 Analyzing spending patterns from', this.transactions.length, 'transactions');
    
    // Group expenses by category and month
    const categoryMonthlyData: Record<string, Record<string, { total: number; count: number; transactions: number[] }>> = {};
    
    // Only analyze expense transactions (negative amounts)
    const expenseTransactions = this.transactions.filter(t => t.amount < 0);
    console.log('💸 Found', expenseTransactions.length, 'expense transactions');
    
    expenseTransactions.forEach(tx => {
      const date = new Date(tx.transaction_date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const category = tx.category;
      const amount = Math.abs(tx.amount);
      
      if (!categoryMonthlyData[category]) {
        categoryMonthlyData[category] = {};
      }
      
      if (!categoryMonthlyData[category][monthKey]) {
        categoryMonthlyData[category][monthKey] = { total: 0, count: 0, transactions: [] };
      }
      
      categoryMonthlyData[category][monthKey].total += amount;
      categoryMonthlyData[category][monthKey].count += 1;
      categoryMonthlyData[category][monthKey].transactions.push(amount);
    });

    // Convert to monthly spending arrays
    Object.entries(categoryMonthlyData).forEach(([category, monthlyData]) => {
      const monthlySpending: MonthlySpending[] = Object.entries(monthlyData)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, data]) => ({
          month,
          amount: data.total,
          transaction_count: data.count,
          average_per_transaction: data.total / data.count,
        }));
      
      if (monthlySpending.length > 0) {
        this.monthlySpendingByCategory.set(category, monthlySpending);
        console.log(`📊 ${category}: ${monthlySpending.length} months of data, avg ₹${Math.round(monthlySpending.reduce((sum, m) => sum + m.amount, 0) / monthlySpending.length)}/month`);
      }
    });
  }

  private calculateTrend(monthlyData: MonthlySpending[]): { factor: number; trend: 'increasing' | 'decreasing' | 'stable' } {
    if (monthlyData.length < 2) return { factor: 1.0, trend: 'stable' };
    
    const amounts = monthlyData.map(m => m.amount);
    
    // Use weighted average of recent months for more accurate trend
    const recentMonths = Math.min(3, amounts.length);
    const recentData = amounts.slice(-recentMonths);
    const olderData = amounts.slice(0, -recentMonths);
    
    if (olderData.length === 0) return { factor: 1.0, trend: 'stable' };
    
    const recentAvg = recentData.reduce((sum, val) => sum + val, 0) / recentData.length;
    const olderAvg = olderData.reduce((sum, val) => sum + val, 0) / olderData.length;
    
    // Calculate trend based on recent vs older average
    const change = (recentAvg - olderAvg) / olderAvg;
    const trendFactor = 1 + (change * 0.5); // Moderate the trend impact
    
    let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (Math.abs(change) > 0.1) { // 10% threshold for significant change
      trend = change > 0 ? 'increasing' : 'decreasing';
    }
    
    console.log(`📈 Trend for category: recent avg ₹${Math.round(recentAvg)}, older avg ₹${Math.round(olderAvg)}, change: ${(change * 100).toFixed(1)}%, trend: ${trend}`);
    
    return { 
      factor: Math.max(0.8, Math.min(1.3, trendFactor)), 
      trend 
    };
  }

  private calculateVolatility(monthlyData: MonthlySpending[]): number {
    if (monthlyData.length < 2) return 0;
    
    const amounts = monthlyData.map(m => m.amount);
    const mean = amounts.reduce((sum, val) => sum + val, 0) / amounts.length;
    const variance = amounts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);
    
    return mean > 0 ? stdDev / mean : 1;
  }

  private getSeasonalFactor(category: string, month: number): number {
    // Indian seasonal spending patterns
    const seasonalFactors: Record<string, Record<number, number>> = {
      food: {
        1: 1.05, 2: 1.0, 3: 1.0, 4: 1.0, 5: 1.0, 6: 0.95,
        7: 0.95, 8: 1.0, 9: 1.05, 10: 1.15, 11: 1.25, 12: 1.15, // Festival season
      },
      shopping: {
        1: 0.9, 2: 0.95, 3: 1.0, 4: 1.0, 5: 1.0, 6: 1.05,
        7: 1.05, 8: 1.1, 9: 1.05, 10: 1.2, 11: 1.3, 12: 1.2, // Festival shopping
      },
      entertainment: {
        1: 1.1, 2: 1.0, 3: 1.0, 4: 1.05, 5: 1.1, 6: 1.0,
        7: 0.95, 8: 1.0, 9: 1.0, 10: 1.15, 11: 1.1, 12: 1.2, // Holiday season
      },
      transport: {
        1: 1.0, 2: 1.0, 3: 1.0, 4: 1.05, 5: 1.05, 6: 0.95,
        7: 0.95, 8: 1.0, 9: 1.0, 10: 1.1, 11: 1.05, 12: 1.1,
      },
      bills: {
        1: 1.0, 2: 1.0, 3: 1.0, 4: 1.0, 5: 1.05, 6: 1.1, // Summer electricity
        7: 1.1, 8: 1.05, 9: 1.0, 10: 1.0, 11: 1.0, 12: 1.0,
      },
      health: {
        1: 1.05, 2: 1.0, 3: 0.95, 4: 0.95, 5: 1.0, 6: 1.05,
        7: 1.1, 8: 1.05, 9: 1.0, 10: 1.0, 11: 1.0, 12: 1.0,
      },
      education: {
        1: 0.9, 2: 0.9, 3: 1.1, 4: 1.2, 5: 1.05, 6: 1.3, // School fees
        7: 1.0, 8: 0.95, 9: 0.9, 10: 1.0, 11: 1.1, 12: 1.0,
      },
      other: {
        1: 1.0, 2: 1.0, 3: 1.0, 4: 1.0, 5: 1.0, 6: 1.0,
        7: 1.0, 8: 1.0, 9: 1.0, 10: 1.05, 11: 1.1, 12: 1.05,
      },
    };

    return seasonalFactors[category]?.[month] || 1.0;
  }

  private calculateConfidence(monthlyData: MonthlySpending[], volatility: number): number {
    let confidence = 0.3; // Base confidence
    
    // Data quantity factor - more data = higher confidence
    const dataPoints = monthlyData.length;
    if (dataPoints >= 6) confidence += 0.3;
    else if (dataPoints >= 4) confidence += 0.2;
    else if (dataPoints >= 3) confidence += 0.15;
    else if (dataPoints >= 2) confidence += 0.1;
    
    // Volatility factor (lower volatility = higher confidence)
    if (volatility < 0.15) confidence += 0.25;
    else if (volatility < 0.25) confidence += 0.2;
    else if (volatility < 0.4) confidence += 0.15;
    else if (volatility < 0.6) confidence += 0.1;
    
    // Consistency factor - check if recent spending is consistent with historical
    if (dataPoints >= 3) {
      const amounts = monthlyData.map(m => m.amount);
      const recentAvg = amounts.slice(-2).reduce((sum, val) => sum + val, 0) / Math.min(2, amounts.length);
      const overallAvg = amounts.reduce((sum, val) => sum + val, 0) / amounts.length;
      const consistency = 1 - Math.min(1, Math.abs(recentAvg - overallAvg) / overallAvg);
      confidence += Math.max(0, consistency) * 0.15;
    }
    
    // Transaction frequency factor - regular transactions = higher confidence
    const avgTransactionsPerMonth = monthlyData.reduce((sum, m) => sum + m.transaction_count, 0) / dataPoints;
    if (avgTransactionsPerMonth >= 10) confidence += 0.1;
    else if (avgTransactionsPerMonth >= 5) confidence += 0.05;
    
    return Math.max(0.2, Math.min(0.95, confidence));
  }

  public generateCategoryPrediction(category: string): PredictionResult | null {
    const monthlyData = this.monthlySpendingByCategory.get(category);
    if (!monthlyData || monthlyData.length === 0) {
      console.log(`❌ No data for category: ${category}`);
      return null;
    }

    console.log(`🔮 Generating prediction for ${category} with ${monthlyData.length} months of data`);

    const amounts = monthlyData.map(m => m.amount);
    
    // Use weighted average giving more importance to recent months
    const weights = amounts.map((_, i) => Math.pow(1.2, i)); // More weight to recent data
    const weightedSum = amounts.reduce((sum, amount, i) => sum + amount * weights[i], 0);
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    const weightedAverage = weightedSum / totalWeight;
    
    const { factor: trendFactor, trend } = this.calculateTrend(monthlyData);
    const volatility = this.calculateVolatility(monthlyData);
    const currentMonth = new Date().getMonth() + 1;
    const seasonalFactor = this.getSeasonalFactor(category, currentMonth);
    const confidence = this.calculateConfidence(monthlyData, volatility);

    // Calculate prediction using weighted average instead of simple average
    let predictedAmount = weightedAverage * trendFactor * seasonalFactor;
    
    // Apply recent spending pattern adjustment
    if (monthlyData.length >= 2) {
      const lastMonth = amounts[amounts.length - 1];
      const secondLastMonth = amounts[amounts.length - 2];
      
      // If there's a significant recent change, adjust prediction
      if (Math.abs(lastMonth - secondLastMonth) / secondLastMonth > 0.2) {
        const recentChangeWeight = 0.3; // 30% weight to recent change
        const recentTrend = lastMonth / secondLastMonth;
        predictedAmount = predictedAmount * (1 - recentChangeWeight) + (lastMonth * recentTrend * seasonalFactor) * recentChangeWeight;
      }
    }
    
    // Calculate prediction range based on actual volatility
    const stdDev = Math.sqrt(amounts.reduce((sum, val) => sum + Math.pow(val - weightedAverage, 2), 0) / amounts.length);
    const predictionRange = {
      min: Math.max(0, predictedAmount - stdDev * 0.8),
      max: predictedAmount + stdDev * 0.8,
    };

    const totalTransactions = monthlyData.reduce((sum, m) => sum + m.transaction_count, 0);
    const lastMonthActual = amounts[amounts.length - 1];
    const historicalAverage = amounts.reduce((sum, val) => sum + val, 0) / amounts.length;

    console.log(`📊 ${category}: Predicted ₹${Math.round(predictedAmount)} (weighted avg: ₹${Math.round(weightedAverage)}, historical avg: ₹${Math.round(historicalAverage)}, last month: ₹${Math.round(lastMonthActual)}, trend: ${trendFactor.toFixed(2)}, seasonal: ${seasonalFactor.toFixed(2)}, confidence: ${Math.round(confidence * 100)}%)`);

    return {
      category,
      predicted_amount: Math.round(predictedAmount),
      confidence_score: confidence,
      factors: {
        historical_average: Math.round(historicalAverage),
        trend_factor: trendFactor,
        seasonal_factor: seasonalFactor,
        volatility_score: volatility,
        data_points: monthlyData.length,
        recent_trend: trend,
        monthly_breakdown: monthlyData,
        last_month_actual: Math.round(lastMonthActual),
        prediction_range: {
          min: Math.round(predictionRange.min),
          max: Math.round(predictionRange.max),
        },
        transaction_count: totalTransactions,
      },
    };
  }

  public generateAllPredictions(): PredictionResult[] {
    console.log('🚀 Generating predictions for all categories...');
    const predictions: PredictionResult[] = [];
    
    for (const category of this.monthlySpendingByCategory.keys()) {
      const prediction = this.generateCategoryPrediction(category);
      if (prediction) {
        predictions.push(prediction);
      }
    }

    console.log(`✅ Generated ${predictions.length} predictions`);
    return predictions.sort((a, b) => b.predicted_amount - a.predicted_amount);
  }

  public generateInsights(predictions: PredictionResult[]): InsightResult[] {
    console.log('💡 Generating insights from predictions...');
    const insights: InsightResult[] = [];
    const currentMonth = new Date().getMonth() + 1;

    // Analyze each prediction for insights
    predictions.forEach(prediction => {
      const { category, predicted_amount, confidence_score, factors } = prediction;
      
      // Only generate insights for predictions with reasonable confidence
      if (confidence_score < 0.4) return;
      
      // Compare with last month if available
      if (factors.last_month_actual && factors.data_points >= 2) {
        const change = ((predicted_amount - factors.last_month_actual) / factors.last_month_actual) * 100;
        
        if (Math.abs(change) > 15 && confidence_score > 0.5) { // 15% threshold for significant change
          const changeType = change > 0 ? 'increase' : 'decrease';
          const insightType = change > 20 ? 'warning' : change > 0 ? 'info' : 'success';
          
          insights.push({
            type: insightType,
            title: `${Math.abs(change).toFixed(0)}% ${changeType} in ${category} spending predicted`,
            message: `Based on ${factors.data_points} months of your spending data, you'll likely spend ₹${predicted_amount.toLocaleString('en-IN')} on ${category} this month (${change > 0 ? '+' : ''}${change.toFixed(0)}% vs last month's ₹${factors.last_month_actual.toLocaleString('en-IN')}).`,
            category,
            confidence: confidence_score,
            predicted_amount,
            supporting_data: {
              last_month: factors.last_month_actual,
              trend: factors.recent_trend,
              data_points: factors.data_points,
              change_percentage: change,
            },
          });
        }
      }

      // Strong trend insights
      if (factors.recent_trend === 'increasing' && confidence_score > 0.6 && factors.trend_factor > 1.1) {
        insights.push({
          type: 'warning',
          title: `${category} spending trending upward`,
          message: `Your ${category} expenses have been consistently increasing over the past few months. Predicted: ₹${predicted_amount.toLocaleString('en-IN')} (${((factors.trend_factor - 1) * 100).toFixed(0)}% trend increase).`,
          category,
          confidence: confidence_score,
          supporting_data: {
            trend_factor: factors.trend_factor,
            data_points: factors.data_points,
          },
        });
      } else if (factors.recent_trend === 'decreasing' && confidence_score > 0.6 && factors.trend_factor < 0.9) {
        insights.push({
          type: 'success',
          title: `Great progress on ${category} spending`,
          message: `You've been successfully reducing ${category} expenses. Keep it up! Predicted: ₹${predicted_amount.toLocaleString('en-IN')} (${((1 - factors.trend_factor) * 100).toFixed(0)}% reduction trend).`,
          category,
          confidence: confidence_score,
          supporting_data: {
            trend_factor: factors.trend_factor,
            data_points: factors.data_points,
          },
        });
      }

      // High volatility warning for significant categories
      if (factors.volatility_score > 0.5 && predicted_amount > 5000 && confidence_score > 0.5) {
        insights.push({
          type: 'info',
          title: `Irregular ${category} spending pattern`,
          message: `Your ${category} spending varies significantly month to month (${(factors.volatility_score * 100).toFixed(0)}% volatility). Consider budgeting ₹${factors.prediction_range.min.toLocaleString('en-IN')}-₹${factors.prediction_range.max.toLocaleString('en-IN')} for better planning.`,
          category,
          confidence: confidence_score,
          supporting_data: {
            volatility: factors.volatility_score,
            prediction_range: factors.prediction_range,
          },
        });
      }

      // Budget alerts for high spending categories
      if (predicted_amount > 15000 && confidence_score > 0.7) {
        insights.push({
          type: 'info',
          title: `High ${category} spending predicted`,
          message: `You're predicted to spend ₹${predicted_amount.toLocaleString('en-IN')} on ${category} this month. This is based on ${factors.data_points} months of your actual spending patterns.`,
          category,
          confidence: confidence_score,
          predicted_amount,
          supporting_data: {
            historical_average: factors.historical_average,
            data_points: factors.data_points,
          },
        });
      }
    });

    // Seasonal insights for Indian context
    if ([10, 11, 12].includes(currentMonth)) {
      const festivalCategories = predictions.filter(p => 
        ['food', 'shopping', 'entertainment'].includes(p.category) && p.confidence_score > 0.5
      );
      
      if (festivalCategories.length > 0) {
        const festivalIncrease = festivalCategories.reduce((sum, p) => {
          const seasonalBoost = Math.max(0, (p.factors.seasonal_factor - 1) * p.factors.historical_average);
          return sum + seasonalBoost;
        }, 0);

        if (festivalIncrease > 2000) {
          insights.push({
            type: 'info',
            title: 'Festival Season Budget Alert',
            message: `Based on your historical spending patterns, festival season may increase your expenses by approximately ₹${Math.round(festivalIncrease).toLocaleString('en-IN')} this month across food, shopping, and entertainment.`,
            confidence: 0.8,
            predicted_amount: Math.round(festivalIncrease),
            supporting_data: {
              affected_categories: festivalCategories.map(p => p.category),
              seasonal_boost: festivalIncrease,
            },
          });
        }
      }
    }

    // Overall spending insight
    const totalPredicted = predictions.reduce((sum, p) => sum + p.predicted_amount, 0);
    const avgConfidence = predictions.reduce((sum, p) => sum + p.confidence_score, 0) / predictions.length;
    
    if (totalPredicted > 0 && predictions.length > 0 && avgConfidence > 0.5) {
      const totalTransactions = predictions.reduce((sum, p) => sum + p.factors.transaction_count, 0);
      const maxDataPoints = Math.max(...predictions.map(p => p.factors.data_points));
      
      insights.push({
        type: 'info',
        title: 'Monthly spending forecast',
        message: `Total predicted spending: ₹${totalPredicted.toLocaleString('en-IN')} across ${predictions.length} categories. Prediction based on ${totalTransactions} actual transactions over ${maxDataPoints} months with ${Math.round(avgConfidence * 100)}% average confidence.`,
        confidence: avgConfidence,
        predicted_amount: totalPredicted,
        supporting_data: {
          categories_count: predictions.length,
          total_transactions: totalTransactions,
          months_analyzed: maxDataPoints,
          average_confidence: avgConfidence,
        },
      });
    }

    console.log(`💡 Generated ${insights.length} insights`);
    
    // Sort by confidence and relevance, limit to top insights
    return insights
      .sort((a, b) => {
        // Prioritize warnings and high confidence
        const aScore = (a.type === 'warning' ? 2 : a.type === 'success' ? 1 : 0) + a.confidence;
        const bScore = (b.type === 'warning' ? 2 : b.type === 'success' ? 1 : 0) + b.confidence;
        return bScore - aScore;
      })
      .slice(0, 6); // Limit to top 6 insights
  }

  // Static method to create engine from user transactions
  static async createFromUserTransactions(userId: string): Promise<MLPredictionEngine | null> {
    try {
      console.log('🔍 Fetching transactions for user:', userId);
      
      const { data: transactions, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .gte('transaction_date', new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]) // Last year
        .order('transaction_date', { ascending: true });

      if (error) {
        console.error('❌ Error fetching transactions:', error);
        throw error;
      }
      
      if (!transactions || transactions.length < 5) {
        console.log('❌ Insufficient transaction data:', transactions?.length || 0, 'transactions');
        return null;
      }

      console.log('✅ Fetched', transactions.length, 'transactions');
      return new MLPredictionEngine(transactions);
    } catch (error) {
      console.error('❌ Error creating ML engine:', error);
      return null;
    }
  }
}

// Utility functions for prediction analysis
export const analyzePredictionAccuracy = async (userId: string, predictions: PredictionResult[]) => {
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  
  try {
    const { data: actualTransactions } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .gte('transaction_date', `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`)
      .lt('transaction_date', `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`);

    if (!actualTransactions) return null;

    const actualByCategory: Record<string, number> = {};
    actualTransactions.forEach(tx => {
      if (tx.amount < 0) {
        const category = tx.category;
        actualByCategory[category] = (actualByCategory[category] || 0) + Math.abs(tx.amount);
      }
    });

    const accuracy = predictions.map(pred => {
      const actual = actualByCategory[pred.category] || 0;
      const predicted = pred.predicted_amount;
      const error = Math.abs(actual - predicted) / Math.max(actual, predicted, 1);
      const withinRange = actual >= pred.factors.prediction_range.min && actual <= pred.factors.prediction_range.max;
      
      return {
        category: pred.category,
        predicted,
        actual,
        accuracy: 1 - error,
        error_percentage: error * 100,
        within_prediction_range: withinRange,
        confidence_score: pred.confidence_score,
      };
    });

    return accuracy;
  } catch (error) {
    console.error('Error analyzing prediction accuracy:', error);
    return null;
  }
};