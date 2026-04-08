// Demo data generator for testing ML predictions
export const generateDemoTransactions = (months: number = 6) => {
  const transactions = [];
  const categories = ['food', 'transport', 'shopping', 'entertainment', 'bills', 'health'];
  
  // More realistic base amounts for Indian context with some variation
  const baseAmounts = {
    food: 12000,      // ₹12,000/month for food
    transport: 4000,  // ₹4,000/month for transport
    shopping: 6000,   // ₹6,000/month for shopping
    entertainment: 3000, // ₹3,000/month for entertainment
    bills: 5000,      // ₹5,000/month for bills
    health: 2000,     // ₹2,000/month for health
  };

  const currentDate = new Date();
  
  for (let monthOffset = months; monthOffset >= 0; monthOffset--) {
    const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - monthOffset, 1);
    const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
    
    categories.forEach(category => {
      const baseAmount = baseAmounts[category as keyof typeof baseAmounts];
      
      // Add realistic variations and trends
      const monthlyVariation = 0.8 + Math.random() * 0.4; // 80% to 120% of base
      const seasonalFactor = getSeasonalFactor(category, monthDate.getMonth() + 1);
      
      // Create realistic trends - some categories increase over time, others decrease
      let trendFactor = 1;
      if (category === 'food') {
        // Food costs tend to increase slightly over time (inflation)
        trendFactor = 1 + (months - monthOffset) * 0.02;
      } else if (category === 'transport') {
        // Transport might have seasonal patterns
        trendFactor = 1 + (months - monthOffset) * 0.01;
      } else if (category === 'shopping') {
        // Shopping might be more variable
        trendFactor = 1 + (Math.random() - 0.5) * 0.1;
      } else if (category === 'entertainment') {
        // Entertainment might decrease in recent months (budget consciousness)
        trendFactor = 1 - (months - monthOffset) * 0.015;
      }
      
      const monthlyBudget = baseAmount * monthlyVariation * seasonalFactor * trendFactor;
      
      // Generate realistic number of transactions per category
      const transactionsPerMonth = getTransactionCount(category);
      
      for (let i = 0; i < transactionsPerMonth; i++) {
        const day = Math.floor(Math.random() * daysInMonth) + 1;
        const hour = generateRealisticHour(category);
        const transactionDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), day, hour);
        
        // Create realistic transaction amounts
        const amount = generateRealisticAmount(category, monthlyBudget / transactionsPerMonth);
        
        transactions.push({
          id: `demo-${category}-${monthOffset}-${i}`,
          account_id: 'demo-account',
          amount: -Math.round(amount), // Negative for expenses
          category: category as any,
          transaction_date: transactionDate.toISOString(),
          description: generateDescription(category),
          merchant: generateMerchant(category),
          is_recurring: category === 'bills' && Math.random() > 0.7, // Some bills are recurring
          is_flagged: false,
          created_at: transactionDate.toISOString(),
        });
      }
    });
  }
  
  // Add some income transactions
  for (let monthOffset = months; monthOffset >= 0; monthOffset--) {
    const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - monthOffset, 1);
    const salaryDay = 1; // Salary on 1st of month
    const salaryDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), salaryDay);
    
    // Add slight salary increases over time
    const baseSalary = 50000;
    const salaryIncrease = 1 + (months - monthOffset) * 0.005; // 0.5% increase per month
    const salary = baseSalary * salaryIncrease + (Math.random() - 0.5) * 2000; // Small variation
    
    transactions.push({
      id: `demo-income-${monthOffset}`,
      account_id: 'demo-account',
      amount: Math.round(salary),
      category: 'income' as any,
      transaction_date: salaryDate.toISOString(),
      description: 'Salary Credit',
      merchant: 'Company Ltd',
      is_recurring: true,
      is_flagged: false,
      created_at: salaryDate.toISOString(),
    });
  }
  
  return transactions.sort((a, b) => new Date(a.transaction_date).getTime() - new Date(b.transaction_date).getTime());
};

// Generate realistic hours for different categories (for behavioral analysis)
const generateRealisticHour = (category: string): number => {
  const hourPatterns: Record<string, number[]> = {
    food: [8, 9, 12, 13, 19, 20, 21], // Meal times
    transport: [7, 8, 9, 17, 18, 19], // Commute times
    shopping: [10, 11, 14, 15, 16, 20, 21], // Shopping hours
    entertainment: [18, 19, 20, 21, 22, 23], // Evening entertainment
    bills: [10, 11, 14, 15, 16], // Business hours
    health: [9, 10, 11, 14, 15, 16], // Clinic hours
  };
  
  const hours = hourPatterns[category] || [10, 11, 14, 15, 16];
  return hours[Math.floor(Math.random() * hours.length)];
};

const getTransactionCount = (category: string): number => {
  const counts: Record<string, number> = {
    food: 15 + Math.floor(Math.random() * 10), // 15-25 food transactions
    transport: 8 + Math.floor(Math.random() * 8), // 8-16 transport
    shopping: 5 + Math.floor(Math.random() * 8), // 5-13 shopping
    entertainment: 3 + Math.floor(Math.random() * 5), // 3-8 entertainment
    bills: 3 + Math.floor(Math.random() * 3), // 3-6 bills
    health: 2 + Math.floor(Math.random() * 4), // 2-6 health
  };
  
  return counts[category] || 5;
};

const generateRealisticAmount = (category: string, baseAmount: number): number => {
  // Different categories have different spending patterns
  const patterns: Record<string, { min: number; max: number; distribution: 'normal' | 'exponential' }> = {
    food: { min: 0.3, max: 2.5, distribution: 'exponential' }, // Wide range, some expensive meals
    transport: { min: 0.5, max: 2.0, distribution: 'normal' }, // More consistent
    shopping: { min: 0.2, max: 5.0, distribution: 'exponential' }, // Occasional big purchases
    entertainment: { min: 0.4, max: 3.0, distribution: 'normal' },
    bills: { min: 0.8, max: 1.3, distribution: 'normal' }, // Most consistent
    health: { min: 0.3, max: 4.0, distribution: 'exponential' }, // Occasional expensive treatments
  };
  
  const pattern = patterns[category] || { min: 0.5, max: 2.0, distribution: 'normal' };
  
  let multiplier: number;
  if (pattern.distribution === 'exponential') {
    // Exponential distribution - many small amounts, few large ones
    multiplier = pattern.min + (pattern.max - pattern.min) * Math.pow(Math.random(), 2);
  } else {
    // Normal distribution
    multiplier = pattern.min + (pattern.max - pattern.min) * Math.random();
  }
  
  return baseAmount * multiplier;
};

const getSeasonalFactor = (category: string, month: number): number => {
  const seasonalFactors: Record<string, Record<number, number>> = {
    food: {
      1: 1.1, 2: 1.0, 3: 1.0, 4: 1.1, 5: 1.0, 6: 0.9,
      7: 0.9, 8: 1.0, 9: 1.1, 10: 1.3, 11: 1.4, 12: 1.2,
    },
    shopping: {
      1: 0.8, 2: 0.9, 3: 1.0, 4: 1.0, 5: 1.0, 6: 1.1,
      7: 1.1, 8: 1.2, 9: 1.1, 10: 1.4, 11: 1.5, 12: 1.3,
    },
    entertainment: {
      1: 1.2, 2: 1.0, 3: 1.0, 4: 1.1, 5: 1.2, 6: 1.0,
      7: 0.9, 8: 1.0, 9: 1.0, 10: 1.3, 11: 1.2, 12: 1.4,
    },
    transport: {
      1: 1.0, 2: 1.0, 3: 1.0, 4: 1.1, 5: 1.1, 6: 0.9,
      7: 0.9, 8: 1.0, 9: 1.0, 10: 1.2, 11: 1.1, 12: 1.2,
    },
    bills: {
      1: 1.0, 2: 1.0, 3: 1.0, 4: 1.0, 5: 1.0, 6: 1.1,
      7: 1.1, 8: 1.1, 9: 1.0, 10: 1.0, 11: 1.0, 12: 1.0,
    },
    health: {
      1: 1.1, 2: 1.0, 3: 0.9, 4: 0.9, 5: 1.0, 6: 1.1,
      7: 1.2, 8: 1.1, 9: 1.0, 10: 1.0, 11: 1.0, 12: 1.0,
    },
  };

  return seasonalFactors[category]?.[month] || 1.0;
};

const generateDescription = (category: string): string => {
  const descriptions: Record<string, string[]> = {
    food: ['Grocery shopping', 'Restaurant meal', 'Food delivery', 'Coffee shop', 'Lunch', 'Dinner'],
    transport: ['Uber ride', 'Metro card recharge', 'Fuel', 'Bus ticket', 'Auto rickshaw', 'Parking'],
    shopping: ['Online shopping', 'Clothing', 'Electronics', 'Books', 'Home items', 'Gifts'],
    entertainment: ['Movie tickets', 'Concert', 'Gaming', 'Streaming subscription', 'Sports event', 'Party'],
    bills: ['Electricity bill', 'Internet bill', 'Phone bill', 'Water bill', 'Gas bill', 'Insurance'],
    health: ['Doctor visit', 'Medicines', 'Gym membership', 'Health checkup', 'Dental care', 'Vitamins'],
  };

  const categoryDescriptions = descriptions[category] || ['Expense'];
  return categoryDescriptions[Math.floor(Math.random() * categoryDescriptions.length)];
};

const generateMerchant = (category: string): string => {
  const merchants: Record<string, string[]> = {
    food: ['Swiggy', 'Zomato', 'BigBasket', 'McDonald\'s', 'Starbucks', 'Local Restaurant'],
    transport: ['Uber', 'Ola', 'Delhi Metro', 'Indian Oil', 'HP Petrol', 'Local Auto'],
    shopping: ['Amazon', 'Flipkart', 'Myntra', 'Reliance Digital', 'Local Store', 'Mall'],
    entertainment: ['BookMyShow', 'Netflix', 'Spotify', 'Gaming Store', 'Event Organizer', 'Club'],
    bills: ['BSES', 'Airtel', 'Jio', 'Delhi Jal Board', 'LIC', 'HDFC Bank'],
    health: ['Apollo Pharmacy', 'Local Clinic', 'Cult.fit', 'Diagnostic Center', 'Dentist', 'Medical Store'],
  };

  const categoryMerchants = merchants[category] || ['Merchant'];
  return categoryMerchants[Math.floor(Math.random() * categoryMerchants.length)];
};