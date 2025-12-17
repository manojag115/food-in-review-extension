/**
 * Uber Eats Provider
 * Scrapes order history from Uber Eats
 */
class UberEatsProvider extends BaseProvider {
  getName() {
    return 'Uber Eats';
  }

  isSupported() {
    return window.location.hostname === 'www.ubereats.com' && 
           window.location.pathname.includes('/orders');
  }

  /**
   * Extract orders from Uber Eats order history page
   * @returns {Promise<Array<Order>>} Array of order objects
   */
  async extractOrders() {
    const orders = [];
    
    try {
      // Wait for page to load
      await this.waitForElement('[data-test="order-card"]', 5000);
      
      // Find all order cards on the page
      const orderElements = document.querySelectorAll('[data-test="order-card"]');
      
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
      console.error('Error extracting Uber Eats orders:', error);
    }
    
    return orders;
  }

  /**
   * Extract order data from a single order element
   */
  async extractOrderFromElement(element) {
    // Click to expand order details if needed
    const clickable = element.querySelector('[role="button"]');
    if (clickable && !element.querySelector('[data-test="order-items"]')) {
      clickable.click();
      await this.sleep(500); // Wait for details to load
    }

    // Extract restaurant name
    const restaurantElement = element.querySelector('h3, [data-test="store-name"]');
    const restaurant = restaurantElement ? restaurantElement.textContent.trim() : 'Unknown Restaurant';

    // Extract date
    const dateElement = element.querySelector('[data-test="order-date"], time');
    let orderDate = new Date();
    if (dateElement) {
      const dateText = dateElement.textContent.trim() || dateElement.getAttribute('datetime');
      orderDate = this.parseDate(dateText);
    }

    // Extract items
    const items = [];
    const itemElements = element.querySelectorAll('[data-test="order-item"], li');
    itemElements.forEach(itemEl => {
      const textContent = itemEl.textContent.trim();
      if (textContent && textContent.length > 0) {
        // Try to extract quantity and name
        const quantityMatch = textContent.match(/^(\d+)\s*x?\s*(.+)/i);
        if (quantityMatch) {
          items.push({
            name: quantityMatch[2].trim(),
            quantity: parseInt(quantityMatch[1]),
            price: 0 // Item-level prices not easily available on Uber Eats
          });
        } else {
          items.push({
            name: textContent,
            quantity: 1,
            price: 0
          });
        }
      }
    });

    // Extract total
    const totalElement = element.querySelector('[data-test="order-total"], [class*="total"]');
    let total = 0;
    if (totalElement) {
      const totalText = totalElement.textContent;
      total = this.parsePrice(totalText);
    }

    // Try to determine cuisine from restaurant name or items
    const cuisine = this.determineCuisine(restaurant, items);

    // Create unique ID using restaurant, date, and random component
    const dateStr = orderDate.getTime();
    const restaurantHash = restaurant.toLowerCase().replace(/\s/g, '-');
    const randomComponent = Math.floor(Math.random() * 1000000);
    const id = `ubereats-${restaurantHash}-${dateStr}-${randomComponent}`;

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
      provider: 'Uber Eats'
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
  module.exports = UberEatsProvider;
}
