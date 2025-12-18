/**
 * Storage Utility
 * Handles Chrome storage operations for order data
 */
class StorageManager {
  /**
   * Save orders to Chrome storage
   * @param {Array<Order>} orders Array of order objects
   * @returns {Promise<void>}
   */
  static async saveOrders(orders) {
    return new Promise((resolve, reject) => {
      // Convert Date objects to ISO strings for proper serialization
      const ordersToSave = orders.map(order => ({
        ...order,
        date: order.date instanceof Date ? order.date.toISOString() : order.date
      }));
      
      chrome.storage.local.set({ orders: ordersToSave }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  }

  /**
   * Load orders from Chrome storage
   * @returns {Promise<Array<Order>>} Array of order objects
   */
  static async loadOrders() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get(['orders'], (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          const orders = result.orders || [];
          // Convert date strings back to Date objects
          const processedOrders = orders.map(order => ({
            ...order,
            date: new Date(order.date)
          }));
          resolve(processedOrders);
        }
      });
    });
  }

  /**
   * Add new orders to existing ones (avoiding duplicates)
   * @param {Array<Order>} newOrders New orders to add
   * @returns {Promise<Array<Order>>} All orders after adding
   */
  static async addOrders(newOrders) {
    const existingOrders = await this.loadOrders();
    
    // Create a map of existing order IDs
    const existingIds = new Set(existingOrders.map(o => o.id));
    
    // Filter out duplicates
    const uniqueNewOrders = newOrders.filter(order => !existingIds.has(order.id));
    
    // Combine and sort by date (newest first)
    const allOrders = [...existingOrders, ...uniqueNewOrders]
      .sort((a, b) => b.date - a.date);
    
    await this.saveOrders(allOrders);
    return allOrders;
  }

  /**
   * Clear all stored orders
   * @returns {Promise<void>}
   */
  static async clearOrders() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.remove(['orders'], () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  }

  /**
   * Get storage usage stats
   * @returns {Promise<{bytesInUse: number}>}
   */
  static async getStorageStats() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.getBytesInUse(['orders'], (bytes) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve({ bytesInUse: bytes });
        }
      });
    });
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = StorageManager;
}
