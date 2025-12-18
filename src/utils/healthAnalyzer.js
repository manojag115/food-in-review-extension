/**
 * Health Analyzer
 * Uses static analysis for health insights
 */

class HealthAnalyzer {
  constructor() {
    this.isInitialized = true;
  }

  /**
   * Initialize the analyzer (no-op for static analysis)
   * @returns {Promise<void>}
   */
  async initialize() {
    return Promise.resolve();
  }

  /**
   * Analyze orders and generate health insights
   * @param {Array} orders - Array of order objects
   * @returns {Promise<Object>} Health insights
   */
  async analyzeOrders(orders) {
    if (orders.length === 0) {
      return this.getDefaultInsights();
    }

    // Use static analysis
    return this.getStaticAnalysis(orders);
  }

  /**
   * Static analysis of orders
   * @param {Array} orders - Array of order objects
   * @returns {Object} Health insights
   */
  getStaticAnalysis(orders) {
    const cuisines = new Set(orders.map(o => o.cuisine));
    const totalOrders = orders.length;
    const avgValue = orders.reduce((sum, o) => sum + o.total, 0) / totalOrders;

    // Calculate days with orders
    const dates = orders.map(o => new Date(o.date).toDateString());
    const uniqueDates = new Set(dates).size;
    const daysBetween = Math.ceil(
      (Math.max(...orders.map(o => new Date(o.date))) - Math.min(...orders.map(o => new Date(o.date)))) 
      / (1000 * 60 * 60 * 24)
    );
    const orderingFrequency = uniqueDates / Math.max(1, daysBetween);

    // Calculate health score
    const diversityScore = Math.min((cuisines.size / 10) * 40, 40);
    const frequencyScore = 40 * Math.max(0, 1 - orderingFrequency);
    const valueScore = 20 * Math.max(0, 1 - (avgValue / 25 - 1));
    const healthScore = Math.round(diversityScore + frequencyScore + valueScore);

    // Generate concerns based on data
    const concerns = [];
    if (orderingFrequency > 0.5) {
      concerns.push('High ordering frequency - you order on more than half of all days');
    } else if (orderingFrequency > 0.3) {
      concerns.push('Moderate ordering frequency - consider cooking at home more often');
    }
    if (cuisines.size < 3) {
      concerns.push('Limited cuisine diversity - only ' + cuisines.size + ' cuisine types');
    }
    if (avgValue > 35) {
      concerns.push('High average order value ($' + avgValue.toFixed(2) + ') - consider simpler meals');
    } else if (avgValue > 25) {
      concerns.push('Above-average order value - meals are more expensive than typical');
    }

    // Generate recommendations
    const recommendations = [];
    if (cuisines.size < 5) {
      recommendations.push('Try ' + (5 - cuisines.size) + ' new cuisine types for better nutritional variety');
    }
    if (orderingFrequency > 0.3) {
      const targetPerWeek = 2;
      const currentPerWeek = (orderingFrequency * 7).toFixed(1);
      recommendations.push('Reduce from ' + currentPerWeek + ' to ' + targetPerWeek + ' orders per week');
    }
    if (avgValue > 25) {
      recommendations.push('Choose simpler meals to reduce average order cost');
    }
    recommendations.push('Balance indulgent meals with healthier, lighter options');

    // Generate detailed explanation
    let explanation = 'Your health score is ' + healthScore + '/100. ';
    if (healthScore >= 70) {
      explanation += 'Great job! Your ordering habits are quite healthy.';
    } else if (healthScore >= 50) {
      explanation += 'Your habits are moderate. There\'s room for improvement.';
    } else {
      explanation += 'Consider making some changes to improve your ordering habits.';
    }
    
    explanation += ' You order from ' + cuisines.size + ' different cuisine types';
    explanation += ', average ' + (orderingFrequency * 7).toFixed(1) + ' times per week';
    explanation += ', spending an average of $' + avgValue.toFixed(2) + ' per order.';

    return {
      healthScore: healthScore,
      scoreExplanation: explanation,
      concerns: concerns.length > 0 ? concerns : ['Your ordering habits look balanced!'],
      recommendations: recommendations.length > 0 ? recommendations.slice(0, 3) : ['Keep maintaining your current habits!'],
      generatedAt: new Date().toISOString(),
      method: 'static-analysis'
    };
  }

  /**
   * Get default insights when no orders exist
   * @returns {Object} Default insights
   */
  getDefaultInsights() {
    return {
      healthScore: 0,
      scoreExplanation: 'No orders to analyze',
      concerns: ['No order history available'],
      recommendations: ['Start tracking your orders to get health insights'],
      generatedAt: new Date().toISOString()
    };
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = HealthAnalyzer;
}

// Export as singleton instance for browsers
if (typeof window !== 'undefined') {
  window.HealthAnalyzer = HealthAnalyzer;
  window.healthAnalyzer = new HealthAnalyzer();
}
