/**
 * Base Provider Interface
 * All food delivery providers must implement this interface
 */
class BaseProvider {
  constructor() {
    if (new.target === BaseProvider) {
      throw new TypeError("Cannot construct BaseProvider instances directly");
    }
  }

  /**
   * Get the provider name
   * @returns {string} Provider name
   */
  getName() {
    throw new Error("Method 'getName()' must be implemented");
  }

  /**
   * Check if current page is supported by this provider
   * @returns {boolean} True if page is supported
   */
  isSupported() {
    throw new Error("Method 'isSupported()' must be implemented");
  }

  /**
   * Extract order data from the current page
   * @returns {Promise<Array<Order>>} Array of order objects
   */
  async extractOrders() {
    throw new Error("Method 'extractOrders()' must be implemented");
  }

  /**
   * Order data structure:
   * {
   *   id: string,
   *   date: Date,
   *   restaurant: string,
   *   cuisine: string,
   *   items: Array<{name: string, quantity: number, price: number}>,
   *   subtotal: number,
   *   tax: number,
   *   deliveryFee: number,
   *   tip: number,
   *   total: number,
   *   provider: string
   * }
   */
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = BaseProvider;
}
