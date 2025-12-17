/**
 * DoorDash Provider
 * Scrapes order history from DoorDash
 */
class DoorDashProvider extends BaseProvider {
  getName() {
    return 'DoorDash';
  }

  isSupported() {
    return window.location.hostname === 'www.doordash.com' && 
           window.location.pathname.includes('/orders');
  }

  /**
   * Extract orders from DoorDash order history page
   * @returns {Promise<Array<Order>>} Array of order objects
   */
  async extractOrders() {
    const orders = [];
    
    try {
      // Wait for page to load
      await this.waitForElement('[data-anchor-id*="OrderHistoryItem"]', 5000);
      
      // Find all order items on the page
      const orderElements = document.querySelectorAll('[data-anchor-id*="OrderHistoryItem"]');
      
      for (const orderElement of orderElements) {
        try {
          const order = await this.extractOrderFromElement(orderElement);
          if (order) {
            orders.push(order);
          }
        } catch (error) {
          console.error('Error extracting order:', error);
        }
      }
    } catch (error) {
      console.error('Error extracting DoorDash orders:', error);
    }
    
    return orders;
  }

  /**
   * Extract order data from a single order element
   */
  async extractOrderFromElement(element) {
    // Click to expand order details
    const clickable = element.querySelector('[role="button"]');
    if (clickable) {
      clickable.click();
      await this.sleep(500); // Wait for details to load
    }

    // Extract restaurant name
    const restaurantElement = element.querySelector('[data-anchor-id*="StoreName"]');
    const restaurant = restaurantElement ? restaurantElement.textContent.trim() : 'Unknown Restaurant';

    // Extract date
    const dateElement = element.querySelector('[data-anchor-id*="OrderDate"]');
    let orderDate = new Date();
    if (dateElement) {
      const dateText = dateElement.textContent.trim();
      orderDate = this.parseDate(dateText);
    }

    // Extract items
    const items = [];
    const itemElements = element.querySelectorAll('[data-anchor-id*="OrderItem"]');
    itemElements.forEach(itemEl => {
      const nameElement = itemEl.querySelector('[data-anchor-id*="ItemName"]');
      const priceElement = itemEl.querySelector('[data-anchor-id*="ItemPrice"]');
      const quantityElement = itemEl.querySelector('[data-anchor-id*="ItemQuantity"]');
      
      if (nameElement) {
        items.push({
          name: nameElement.textContent.trim(),
          quantity: quantityElement ? parseInt(quantityElement.textContent) || 1 : 1,
          price: priceElement ? this.parsePrice(priceElement.textContent) : 0
        });
      }
    });

    // Extract total
    const totalElement = element.querySelector('[data-anchor-id*="OrderTotal"]');
    const total = totalElement ? this.parsePrice(totalElement.textContent) : 0;

    // Try to determine cuisine from restaurant name or items
    const cuisine = this.determineCuisine(restaurant, items);

    // Create unique ID using restaurant, date, and random component
    const dateStr = orderDate.getTime();
    const restaurantHash = restaurant.toLowerCase().replace(/\s/g, '-');
    const randomComponent = Math.floor(Math.random() * 1000000);
    const id = `doordash-${restaurantHash}-${dateStr}-${randomComponent}`;

    return {
      id: id,
      date: orderDate,
      restaurant: restaurant,
      cuisine: cuisine,
      items: items,
      subtotal: total * 0.85, // Estimate
      tax: total * 0.08, // Estimate
      deliveryFee: 0, // Not easily extractable
      tip: 0, // Not easily extractable
      total: total,
      provider: 'DoorDash'
    };
  }

  /**
   * Parse price string to number
   */
  parsePrice(priceStr) {
    if (!priceStr) return 0;
    // Match common currency formats: $12.34, 12.34, 1,234.56
    // Remove currency symbols first
    const cleaned = priceStr.replace(/[^\d.,]/g, '');
    // Replace comma thousand separators with nothing, keep decimal point
    const normalized = cleaned.replace(/,(\d{3})/g, '$1');
    const match = normalized.match(/\d+(?:\.\d{1,2})?/);
    return match ? parseFloat(match[0]) : 0;
  }

  /**
   * Parse date string to Date object
   */
  parseDate(dateStr) {
    // Handle various date formats
    const cleanStr = dateStr.replace(/[,]/g, '');
    const date = new Date(cleanStr);
    return isNaN(date.getTime()) ? new Date() : date;
  }

  /**
   * Determine cuisine type from restaurant name and items
   */
  determineCuisine(restaurant, items) {
    const restaurantLower = restaurant.toLowerCase();
    const itemNames = items.map(i => i.name.toLowerCase()).join(' ');
    
    const cuisineKeywords = {
      'Italian': ['pizza', 'pasta', 'italian', 'pizzeria', 'trattoria'],
      'Chinese': ['chinese', 'wok', 'dim sum', 'noodle', 'fried rice'],
      'Mexican': ['mexican', 'taco', 'burrito', 'quesadilla', 'enchilada', 'chipotle'],
      'Japanese': ['sushi', 'ramen', 'japanese', 'teriyaki', 'bento'],
      'Indian': ['indian', 'curry', 'tandoori', 'biryani', 'naan'],
      'Thai': ['thai', 'pad thai', 'curry'],
      'American': ['burger', 'fries', 'bbq', 'wings', 'sandwich', 'grill'],
      'Mediterranean': ['mediterranean', 'gyro', 'falafel', 'hummus', 'kebab'],
      'Korean': ['korean', 'kimchi', 'bulgogi', 'bibimbap'],
      'Vietnamese': ['pho', 'banh mi', 'vietnamese']
    };

    for (const [cuisine, keywords] of Object.entries(cuisineKeywords)) {
      for (const keyword of keywords) {
        if (restaurantLower.includes(keyword) || itemNames.includes(keyword)) {
          return cuisine;
        }
      }
    }

    return 'Other';
  }

  /**
   * Wait for element to appear
   */
  waitForElement(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const element = document.querySelector(selector);
      if (element) {
        return resolve(element);
      }

      const observer = new MutationObserver((mutations, obs) => {
        const element = document.querySelector(selector);
        if (element) {
          obs.disconnect();
          resolve(element);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Element ${selector} not found within ${timeout}ms`));
      }, timeout);
    });
  }

  /**
   * Sleep utility
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DoorDashProvider;
}
