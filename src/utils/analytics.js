/**
 * Analytics Engine
 * Analyzes order data to provide insights and statistics
 */
class AnalyticsEngine {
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
   */
  getHealthScore() {
    if (this.orders.length === 0) return 0;

    // Factors for health score:
    // 1. Cuisine diversity (more diverse = healthier)
    // 2. Order frequency (less frequent = healthier)
    // 3. Average order value (lower = healthier, suggests simpler meals)
    
    const cuisines = new Set(this.orders.map(o => o.cuisine));
    const diversityScore = Math.min((cuisines.size / 10) * 100, 40); // Max 40 points
    
    // Calculate days with orders
    const dates = this.orders.map(o => o.date.toDateString());
    const uniqueDates = new Set(dates).size;
    const totalDays = Math.max(1, this.getDaysSinceFirstOrder());
    const orderingFrequency = uniqueDates / totalDays; // 0 to 1 (0 = never, 1 = every day)
    // Lower frequency is better for health (max 40 points when frequency is 0)
    const frequencyScore = Math.max(0, Math.min(40, 40 * (1 - orderingFrequency * 2))); // Scales down as frequency increases
    
    // Average order value score (lower is better, suggests simpler meals)
    const avgValue = this.getAverageOrderValue();
    const valueScore = Math.max(0, 20 - (avgValue / 50 * 20)); // Max 20 points
    
    return Math.round(diversityScore + frequencyScore + valueScore);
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
