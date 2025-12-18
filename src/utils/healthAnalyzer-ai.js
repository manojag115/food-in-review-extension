/**
 * AI-Powered Health Analyzer
 * Uses Transformers.js for intelligent health insights
 * This file is bundled separately to handle the AI model
 */

import { pipeline, env } from '@xenova/transformers';

// Configure Transformers.js for Chrome extension
env.allowLocalModels = false;
env.useBrowserCache = true;

class AIHealthAnalyzer {
  constructor() {
    this.model = null;
    this.isInitialized = false;
    this.initPromise = null;
  }

  /**
   * Initialize the AI model
   * @returns {Promise<void>}
   */
  async initialize() {
    if (this.isInitialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      try {
        console.log('Loading AI health analysis model...');
        
        // Use a text generation model for creating insights
        this.model = await pipeline(
          'text2text-generation',
          'Xenova/flan-t5-base',
          { quantized: true }
        );
        
        this.isInitialized = true;
        console.log('AI model loaded successfully');
      } catch (error) {
        console.error('Error loading AI model:', error);
        this.isInitialized = false;
        throw error;
      }
    })();

    return this.initPromise;
  }

  /**
   * Analyze orders using AI
   * @param {Array} orders - Array of order objects
   * @returns {Promise<Object>} Health insights
   */
  async analyzeOrders(orders) {
    if (orders.length === 0) {
      return this.getDefaultInsights();
    }

    try {
      await this.initialize();
      
      // Calculate detailed metrics
      const metrics = this.calculateMetrics(orders);
      
      // Generate AI insights
      const aiInsights = await this.generateAIInsights(metrics, orders);
      
      // Combine AI insights with metrics
      return this.combineInsights(metrics, aiInsights);
    } catch (error) {
      console.error('AI analysis failed, using fallback:', error);
      return this.getFallbackAnalysis(orders);
    }
  }

  /**
   * Generate AI-powered insights
   * @param {Object} metrics
   * @param {Array} orders
   * @returns {Promise<Object>}
   */
  async generateAIInsights(metrics, orders) {
    const { cuisineCount, avgValue, orderingFrequency, ordersPerWeek } = metrics;
    
    // Get top cuisines for context
    const cuisines = {};
    orders.forEach(o => {
      cuisines[o.cuisine] = (cuisines[o.cuisine] || 0) + 1;
    });
    const topCuisines = Object.entries(cuisines)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => name);

    // Generate concerns using AI
    const concernsPrompt = `You are a nutrition and health expert analyzing someone's food delivery patterns. 

Delivery Habits:
- Frequency: ${ordersPerWeek.toFixed(1)} orders per week
- Cuisine diversity: ${cuisineCount} different cuisine types (top choices: ${topCuisines.join(', ')})
- Average spending: $${avgValue.toFixed(2)} per order

Based on these patterns, identify 2-3 specific health concerns. Consider factors like:
- Frequency of eating out vs. home cooking
- Nutritional balance and variety
- Potential excess sodium, calories, or unhealthy fats from restaurant food
- Budget impact on health choices
- Cuisine types and their typical nutritional profiles

List your concerns as numbered points:`;
    
    const concernsResult = await this.model(concernsPrompt, {
      max_new_tokens: 150,
      temperature: 0.7,
      do_sample: true
    });
    
    // Generate recommendations using AI
    const recsPrompt = `You are a nutrition coach providing personalized recommendations for someone with these food delivery habits:

Current Pattern:
- Orders: ${ordersPerWeek.toFixed(1)} times per week
- Cuisine variety: ${cuisineCount} different types (mainly ${topCuisines.join(', ')})
- Average cost: $${avgValue.toFixed(2)} per order

Provide 3 specific, actionable health recommendations that are:
- Realistic and easy to implement
- Focused on improving nutrition and health outcomes
- Balanced (not overly restrictive)
- Personalized to their current habits

Consider suggesting: meal prep strategies, healthier cuisine choices, portion control, cooking at home more often, or balanced ordering habits.

List as numbered recommendations:`;
    
    const recsResult = await this.model(recsPrompt, {
      max_new_tokens: 180,
      temperature: 0.7,
      do_sample: true
    });

    // Generate overall assessment
    const assessmentPrompt = `As a health and nutrition expert, assess these food delivery habits:

Habits Summary:
- Frequency: ${ordersPerWeek.toFixed(1)} deliveries per week
- Variety: ${cuisineCount} different cuisines
- Spending: $${avgValue.toFixed(2)} average per order

Provide a health assessment considering:
- Recommended limit: 2-3 restaurant meals per week for optimal health
- Importance of home cooking for controlling ingredients and portions
- Balance between convenience and nutrition
- Cuisine variety as a positive factor

Give a brief (2-3 sentence) evaluation of whether these habits support or hinder long-term health goals. Be constructive and balanced in your assessment.`;
    
    const assessmentResult = await this.model(assessmentPrompt, {
      max_new_tokens: 120,
      temperature: 0.7,
      do_sample: true
    });

    return {
      concerns: concernsResult[0].generated_text,
      recommendations: recsResult[0].generated_text,
      assessment: assessmentResult[0].generated_text
    };
  }

  /**
   * Analyze healthiness using the model
   * @param {string} summary
   * @returns {Promise<Object>}
   */
  async analyzeHealthiness(summary) {
    try {
      const result = await this.model(summary);
      return result[0];
    } catch (error) {
      console.error('Model inference failed:', error);
      return { label: 'NEUTRAL', score: 0.5 };
    }
  }

  /**
   * Calculate order metrics
   * @param {Array} orders
   * @returns {Object}
   */
  calculateMetrics(orders) {
    const cuisines = {};
    let totalValue = 0;
    
    orders.forEach(order => {
      cuisines[order.cuisine] = (cuisines[order.cuisine] || 0) + 1;
      totalValue += order.total || 0;
    });

    const cuisineCount = Object.keys(cuisines).length;
    const avgValue = totalValue / orders.length;
    
    // Calculate time-based frequency
    const dates = orders.map(o => new Date(o.date)).filter(d => !isNaN(d));
    if (dates.length > 1) {
      dates.sort((a, b) => a - b);
      const daySpan = (dates[dates.length - 1] - dates[0]) / (1000 * 60 * 60 * 24);
      const ordersPerWeek = (orders.length / Math.max(daySpan, 1)) * 7;
      
      return {
        cuisineCount,
        avgValue,
        orderingFrequency: ordersPerWeek / 7,
        ordersPerWeek
      };
    }
    
    return {
      cuisineCount,
      avgValue,
      orderingFrequency: 0.5,
      ordersPerWeek: 3.5
    };
  }

  /**
   * Combine AI insights with calculated metrics
   * @param {Object} metrics
   * @param {Object} aiInsights
   * @returns {Object}
   */
  combineInsights(metrics, aiInsights) {
    const { cuisineCount, avgValue, orderingFrequency, ordersPerWeek } = metrics;
    
    // Calculate health score
    const diversityScore = Math.min((cuisineCount / 10) * 40, 40);
    const frequencyScore = 40 * Math.max(0, 1 - orderingFrequency);
    const valueScore = 20 * Math.max(0, 1 - (avgValue / 25 - 1));
    const healthScore = Math.round(diversityScore + frequencyScore + valueScore);

    // Parse AI-generated concerns into array
    const concerns = this.parseAIList(aiInsights.concerns);
    
    // Parse AI-generated recommendations into array
    const recommendations = this.parseAIList(aiInsights.recommendations);

    // Create explanation using AI assessment
    let explanation = aiInsights.assessment.trim();
    
    // Append metrics summary if AI didn't include details
    if (!explanation.includes(ordersPerWeek.toFixed(1))) {
      explanation += ` Ordering ${ordersPerWeek.toFixed(1)} times/week from ${cuisineCount} cuisines, averaging $${avgValue.toFixed(2)}/order.`;
    }

    return {
      healthScore,
      scoreExplanation: explanation,
      concerns: concerns.length > 0 ? concerns : ['Your ordering habits look balanced!'],
      recommendations: recommendations.length > 0 ? recommendations.slice(0, 3) : ['Keep up the good work!'],
      generatedAt: new Date().toISOString(),
      method: 'ai-generated',
      metrics: {
        cuisineCount,
        ordersPerWeek: ordersPerWeek.toFixed(1),
        avgValue: avgValue.toFixed(2)
      }
    };
  }

  /**
   * Parse AI-generated text into a list
   * @param {string} text
   * @returns {Array<string>}
   */
  parseAIList(text) {
    if (!text) return [];
    
    // Split by common delimiters
    let items = text
      .split(/[;.\n]/)
      .map(s => s.trim())
      .filter(s => s.length > 10); // Filter out very short fragments
    
    // Try to extract numbered or bulleted items
    const numberedItems = text.match(/\d+[.)]\s*([^.\n]+)/g);
    if (numberedItems && numberedItems.length > 0) {
      items = numberedItems.map(s => s.replace(/^\d+[.)]\s*/, '').trim());
    }
    
    // Add emoji indicators based on keywords
    items = items.map(item => {
      const lower = item.toLowerCase();
      if (lower.includes('high') || lower.includes('excessive') || lower.includes('too much')) {
        return '🔴 ' + item;
      } else if (lower.includes('moderate') || lower.includes('consider') || lower.includes('try')) {
        return '🟡 ' + item;
      } else if (lower.includes('explore') || lower.includes('balance') || lower.includes('cook')) {
        return '✨ ' + item;
      }
      return item;
    });
    
    return items.slice(0, 4); // Limit to 4 items
  }

  /**
   * Fallback analysis when AI fails
   * @param {Array} orders
   * @returns {Object}
   */
  getFallbackAnalysis(orders) {
    const metrics = this.calculateMetrics(orders);
    
    // Use the static analysis from healthAnalyzer
    if (window.healthAnalyzer) {
      return window.healthAnalyzer.getStaticAnalysis(orders);
    }
    
    return this.getDefaultInsights();
  }

  /**
   * Get default insights
   * @returns {Object}
   */
  getDefaultInsights() {
    return {
      healthScore: 0,
      scoreExplanation: 'No orders to analyze',
      concerns: ['No order history available'],
      recommendations: ['Start tracking your orders'],
      generatedAt: new Date().toISOString(),
      method: 'default'
    };
  }
}

// Export for bundler
export default AIHealthAnalyzer;

// Also expose globally for Chrome extension
if (typeof window !== 'undefined') {
  window.AIHealthAnalyzer = AIHealthAnalyzer;
}
