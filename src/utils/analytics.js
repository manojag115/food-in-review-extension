/**
 * Analytics Engine
 * Analyzes order data to provide insights and statistics
 */
class AnalyticsEngine {
  // Constants for health score calculation
  static BASELINE_ORDER_VALUE = 25; // Target average order value for health score
  static MAX_DIVERSITY_SCORE = 40;
  static MAX_FREQUENCY_SCORE = 40;
  static MAX_VALUE_SCORE = 20;

  constructor(orders = []) {
    this.orders = orders;
  }

  /**
   * Update orders data
   */
  setOrders(orders) {
    this.orders = orders;
  }

  /**
   * Calculate total spending
   * @returns {number} Total amount spent
   */
  getTotalSpending() {
    return this.orders.reduce((sum, order) => sum + order.total, 0);
  }

  /**
   * Calculate average order value
   * @returns {number} Average order value
   */
  getAverageOrderValue() {
    if (this.orders.length === 0) return 0;
    return this.getTotalSpending() / this.orders.length;
  }

  /**
   * Get total number of orders
   * @returns {number} Number of orders
   */
  getTotalOrders() {
    return this.orders.length;
  }

  /**
   * Get favorite restaurants (top 5 by order count)
   * @returns {Array<{name: string, count: number, totalSpent: number}>}
   */
  getFavoriteRestaurants() {
    const restaurantStats = {};
    
    this.orders.forEach(order => {
      if (!restaurantStats[order.restaurant]) {
        restaurantStats[order.restaurant] = {
          name: order.restaurant,
          count: 0,
          totalSpent: 0
        };
      }
      restaurantStats[order.restaurant].count++;
      restaurantStats[order.restaurant].totalSpent += order.total;
    });

    return Object.values(restaurantStats)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  /**
   * Get favorite cuisines (top 5 by order count)
   * @returns {Array<{name: string, count: number, totalSpent: number}>}
   */
  getFavoriteCuisines() {
    const cuisineStats = {};
    
    this.orders.forEach(order => {
      if (!cuisineStats[order.cuisine]) {
        cuisineStats[order.cuisine] = {
          name: order.cuisine,
          count: 0,
          totalSpent: 0
        };
      }
      cuisineStats[order.cuisine].count++;
      cuisineStats[order.cuisine].totalSpent += order.total;
    });

    return Object.values(cuisineStats)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  /**
   * Calculate health score (0-100)
   * Based on cuisine diversity and order frequency
   * @returns {number} Health score
   * @deprecated Use getAIHealthInsights() for AI-powered analysis
   */
  getHealthScore() {
    if (this.orders.length === 0) return 0;

    // Factors for health score:
    // 1. Cuisine diversity (more diverse = healthier)
    // 2. Order frequency (less frequent = healthier)
    // 3. Average order value (lower = healthier, suggests simpler meals)
    
    const cuisines = new Set(this.orders.map(o => o.cuisine));
    const diversityScore = Math.min((cuisines.size / 10) * 100, AnalyticsEngine.MAX_DIVERSITY_SCORE);
    
    // Calculate days with orders
    const dates = this.orders.map(o => o.date.toDateString());
    const uniqueDates = new Set(dates).size;
    const totalDays = Math.max(1, this.getDaysSinceFirstOrder());
    const orderingFrequency = uniqueDates / totalDays; // 0 to 1 (0 = never, 1 = every day)
    // Lower frequency is better for health (max 40 points when frequency is 0)
    // Gradually decreases as frequency increases
    const frequencyScore = AnalyticsEngine.MAX_FREQUENCY_SCORE * Math.max(0, 1 - orderingFrequency);
    
    // Average order value score (lower is better, suggests simpler meals)
    const avgValue = this.getAverageOrderValue();
    // Score decreases as average order value exceeds baseline
    const valueRatio = avgValue / AnalyticsEngine.BASELINE_ORDER_VALUE;
    const valueScore = AnalyticsEngine.MAX_VALUE_SCORE * Math.max(0, 1 - (valueRatio - 1));
    
    return Math.round(diversityScore + frequencyScore + valueScore);
  }

  /**
   * Get AI-powered health insights
   * @returns {Promise<Object>} Health insights including score, concerns, and recommendations
   */
  async getAIHealthInsights() {
    // Try to use AI-enhanced analyzer if available
    try {
      if (typeof window !== 'undefined' && window.AIHealthAnalyzer) {
        const aiAnalyzer = new window.AIHealthAnalyzer();
        return await aiAnalyzer.analyzeOrders(this.orders);
      } else if (typeof window !== 'undefined' && window.healthAnalyzer) {
        // Fallback to static analyzer
        return await window.healthAnalyzer.analyzeOrders(this.orders);
      } else {
        throw new Error('Health analyzer not loaded');
      }
    } catch (error) {
      console.error('Error getting AI health insights, falling back to static analysis:', error);
      // Fallback to static analysis
      const healthScore = this.getHealthScore();
      
      const cuisines = new Set(this.orders.map(o => o.cuisine));
      const avgValue = this.getAverageOrderValue();
      const habits = this.getEatingHabits();
      
      const concerns = [];
      const recommendations = [];
      
      if (parseFloat(habits.ordersPerWeek) > 3.5) {
        concerns.push('High ordering frequency - consider cooking at home more');
        recommendations.push('Reduce ordering frequency to 2-3 times per week');
      }
      if (cuisines.size < 3) {
        concerns.push('Limited cuisine diversity - try new types of food');
        recommendations.push('Explore new cuisines for better nutritional variety');
      }
      if (avgValue > 30) {
        concerns.push('High average order value - consider simpler meals');
        recommendations.push('Balance indulgent meals with healthier options');
      }
      
      return {
        healthScore,
        scoreExplanation: `Score based on cuisine diversity (${cuisines.size} types), ordering frequency (${habits.ordersPerWeek} orders/week), and average order value ($${avgValue.toFixed(2)})`,
        concerns: concerns.length > 0 ? concerns : ['Your ordering habits look reasonable!'],
        recommendations: recommendations.length > 0 ? recommendations : ['Keep up the good work!'],
        generatedAt: new Date().toISOString(),
        fallback: true
      };
    }
  }

  /**
   * Get eating habits summary
   * @returns {Object} Eating habits data
   */
  getEatingHabits() {
    if (this.orders.length === 0) {
      return {
        ordersPerWeek: 0,
        mostActiveDay: 'N/A',
        averageOrderValue: 0,
        totalOrders: 0
      };
    }

    const daysSinceFirst = this.getDaysSinceFirstOrder();
    const ordersPerWeek = (this.orders.length / daysSinceFirst) * 7;

    // Find most active day of week
    const dayCount = {};
    this.orders.forEach(order => {
      const day = order.date.toLocaleDateString('en-US', { weekday: 'long' });
      dayCount[day] = (dayCount[day] || 0) + 1;
    });

    const mostActiveDay = Object.entries(dayCount)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    return {
      ordersPerWeek: ordersPerWeek.toFixed(1),
      mostActiveDay: mostActiveDay,
      averageOrderValue: this.getAverageOrderValue().toFixed(2),
      totalOrders: this.orders.length
    };
  }

  /**
   * Get days since first order
   * @returns {number} Number of days
   */
  getDaysSinceFirstOrder() {
    if (this.orders.length === 0) return 0;
    
    const sortedOrders = [...this.orders].sort((a, b) => a.date - b.date);
    const firstOrder = sortedOrders[0];
    const daysDiff = (new Date() - firstOrder.date) / (1000 * 60 * 60 * 24);
    return Math.max(1, Math.ceil(daysDiff));
  }

  /**
   * Get spending by month
   * @returns {Array<{month: string, amount: number}>}
   */
  getSpendingByMonth() {
    const monthlySpending = {};
    
    this.orders.forEach(order => {
      const monthKey = order.date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
      monthlySpending[monthKey] = (monthlySpending[monthKey] || 0) + order.total;
    });

    return Object.entries(monthlySpending)
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => new Date(a.month) - new Date(b.month));
  }

  /**
   * Get top ordered items
   * @returns {Array<{name: string, count: number}>}
   */
  getTopItems() {
    const itemCounts = {};
    
    this.orders.forEach(order => {
      order.items.forEach(item => {
        itemCounts[item.name] = (itemCounts[item.name] || 0) + item.quantity;
      });
    });

    return Object.entries(itemCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AnalyticsEngine;
}
