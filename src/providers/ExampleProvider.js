/**
 * Example Provider Template
 * Use this as a template when adding support for a new food delivery platform
 * 
 * Steps to add a new provider:
 * 1. Copy this file and rename it (e.g., GrubHubProvider.js)
 * 2. Implement all required methods
 * 3. Add to ProviderFactory.js
 * 4. Update manifest.json with new domains
 * 5. Test thoroughly
 */

class ExampleProvider extends BaseProvider {
  /**
   * Return the name of the provider
   * This will be displayed to users
   */
  getName() {
    return 'Example Provider';
  }

  /**
   * Determine if the current page is supported by this provider
   * Check the hostname and path to ensure we're on an order history page
   * @returns {boolean} True if this provider should handle the current page
   */
  isSupported() {
    const hostname = window.location.hostname;
    const pathname = window.location.pathname;
    
    // Example: Check if we're on example.com order history page
    return hostname === 'www.example.com' && pathname.includes('/orders');
  }

  /**
   * Extract all orders from the current page
   * This is the main method that needs to be implemented
   * @returns {Promise<Array<Order>>} Array of order objects
   */
  async extractOrders() {
    const orders = [];
    
    try {
      // Step 1: Wait for the order list to load
      // Replace selector with actual element from the target website
      await this.waitForElement('[data-testid="order-list"]', 5000);
      
      // Step 2: Find all order elements
      // Replace selector with actual order card/item selector
      const orderElements = document.querySelectorAll('[data-testid="order-item"]');
      
      // Step 3: Extract data from each order
      for (const orderElement of orderElements) {
        try {
          const order = await this.extractOrderFromElement(orderElement);
          if (order) {
            orders.push(order);
          }
        } catch (error) {
          console.error('Error extracting individual order:', error);
          // Continue with other orders even if one fails
        }
      }
      
      console.log(`Extracted ${orders.length} orders from ${this.getName()}`);
    } catch (error) {
      console.error(`Error extracting orders from ${this.getName()}:`, error);
    }
    
    return orders;
  }

  /**
   * Extract order data from a single order element
   * @param {HTMLElement} element The DOM element containing order data
   * @returns {Promise<Order>} Order object
   */
  async extractOrderFromElement(element) {
    // If needed, click to expand details
    const expandButton = element.querySelector('[data-testid="expand-order"]');
    if (expandButton && !element.querySelector('[data-testid="order-details"]')) {
      expandButton.click();
      await this.sleep(500); // Wait for expansion animation
    }

    // Extract restaurant name
    // Update selector to match actual website structure
    const restaurantElement = element.querySelector('[data-testid="restaurant-name"]');
    const restaurant = restaurantElement ? 
      restaurantElement.textContent.trim() : 
      'Unknown Restaurant';

    // Extract order date
    // Update selector and date parsing as needed
    const dateElement = element.querySelector('[data-testid="order-date"]');
    let orderDate = new Date();
    if (dateElement) {
      const dateText = dateElement.textContent.trim();
      orderDate = this.parseDate(dateText);
    }

    // Extract items
    const items = [];
    const itemElements = element.querySelectorAll('[data-testid="order-item-name"]');
    
    itemElements.forEach(itemEl => {
      // Extract item details
      const nameElement = itemEl.querySelector('[data-testid="item-name"]');
      const priceElement = itemEl.querySelector('[data-testid="item-price"]');
      const quantityElement = itemEl.querySelector('[data-testid="item-quantity"]');
      
      if (nameElement) {
        const name = nameElement.textContent.trim();
        const quantity = quantityElement ? 
          parseInt(quantityElement.textContent) || 1 : 
          1;
        const price = priceElement ? 
          this.parsePrice(priceElement.textContent) : 
          0;
        
        items.push({ name, quantity, price });
      }
    });

    // Extract financial details
    // Adjust selectors based on website structure
    const subtotalElement = element.querySelector('[data-testid="subtotal"]');
    const taxElement = element.querySelector('[data-testid="tax"]');
    const deliveryFeeElement = element.querySelector('[data-testid="delivery-fee"]');
    const tipElement = element.querySelector('[data-testid="tip"]');
    const totalElement = element.querySelector('[data-testid="total"]');

    const subtotal = subtotalElement ? this.parsePrice(subtotalElement.textContent) : 0;
    const tax = taxElement ? this.parsePrice(taxElement.textContent) : 0;
    const deliveryFee = deliveryFeeElement ? this.parsePrice(deliveryFeeElement.textContent) : 0;
    const tip = tipElement ? this.parsePrice(tipElement.textContent) : 0;
    const total = totalElement ? this.parsePrice(totalElement.textContent) : 
                  (subtotal + tax + deliveryFee + tip);

    // Determine cuisine type
    const cuisine = this.determineCuisine(restaurant, items);

    // Create unique ID (important to avoid duplicates)
    const id = `${this.getName().toLowerCase().replace(/\s/g, '')}-${Date.now()}-${Math.random()}`;

    // Return order object following the standard structure
    return {
      id: id,
      date: orderDate,
      restaurant: restaurant,
      cuisine: cuisine,
      items: items,
      subtotal: subtotal,
      tax: tax,
      deliveryFee: deliveryFee,
      tip: tip,
      total: total,
      provider: this.getName()
    };
  }

  /**
   * Parse a price string to a number
   * Handles various formats like "$12.34", "12,34 €", etc.
   * @param {string} priceStr Price string from DOM
   * @returns {number} Parsed price as number
   */
  parsePrice(priceStr) {
    if (!priceStr) return 0;
    
    // Remove currency symbols and extract number
    // Handles: $12.34, €12,34, 12.34, etc.
    const cleaned = priceStr.replace(/[^\d.,]/g, '');
    const normalized = cleaned.replace(/,/g, '.');
    const match = normalized.match(/\d+\.?\d*/);
    
    return match ? parseFloat(match[0]) : 0;
  }

  /**
   * Parse a date string to a Date object
   * Override this if the provider uses a unique date format
   * @param {string} dateStr Date string from DOM
   * @returns {Date} Parsed date
   */
  parseDate(dateStr) {
    if (!dateStr) return new Date();
    
    // Try standard parsing first
    const date = new Date(dateStr);
    
    // If invalid, try custom parsing
    if (isNaN(date.getTime())) {
      // Example custom parsing for "MM/DD/YYYY" format
      const match = dateStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (match) {
        const [_, month, day, year] = match;
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      }
      
      // If still can't parse, return current date
      return new Date();
    }
    
    return date;
  }

  /**
   * Determine cuisine type from restaurant name and items
   * Uses keyword matching to categorize
   * @param {string} restaurant Restaurant name
   * @param {Array} items Array of item objects
   * @returns {string} Cuisine type
   */
  determineCuisine(restaurant, items) {
    const restaurantLower = restaurant.toLowerCase();
    const itemNames = items.map(i => i.name.toLowerCase()).join(' ');
    const combined = `${restaurantLower} ${itemNames}`;
    
    // Define cuisine keywords
    // Add more cuisines as needed
    const cuisineKeywords = {
      'Italian': ['pizza', 'pasta', 'italian', 'pizzeria', 'trattoria', 'risotto'],
      'Chinese': ['chinese', 'wok', 'dim sum', 'noodle', 'fried rice', 'chow mein'],
      'Mexican': ['mexican', 'taco', 'burrito', 'quesadilla', 'enchilada', 'chipotle', 'salsa'],
      'Japanese': ['sushi', 'ramen', 'japanese', 'teriyaki', 'bento', 'tempura'],
      'Indian': ['indian', 'curry', 'tandoori', 'biryani', 'naan', 'masala'],
      'Thai': ['thai', 'pad thai', 'curry', 'satay'],
      'American': ['burger', 'fries', 'bbq', 'wings', 'sandwich', 'grill', 'steak'],
      'Mediterranean': ['mediterranean', 'gyro', 'falafel', 'hummus', 'kebab', 'shawarma'],
      'Korean': ['korean', 'kimchi', 'bulgogi', 'bibimbap', 'kbbq'],
      'Vietnamese': ['pho', 'banh mi', 'vietnamese', 'spring roll'],
      'Greek': ['greek', 'souvlaki', 'moussaka', 'tzatziki'],
      'French': ['french', 'croissant', 'baguette', 'crepe']
    };

    // Check for matches
    for (const [cuisine, keywords] of Object.entries(cuisineKeywords)) {
      for (const keyword of keywords) {
        if (combined.includes(keyword)) {
          return cuisine;
        }
      }
    }

    // Default to 'Other' if no match found
    return 'Other';
  }

  /**
   * Wait for an element to appear in the DOM
   * Useful for SPAs or dynamically loaded content
   * @param {string} selector CSS selector
   * @param {number} timeout Maximum wait time in milliseconds
   * @returns {Promise<HTMLElement>} The found element
   */
  waitForElement(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
      // Check if element already exists
      const element = document.querySelector(selector);
      if (element) {
        return resolve(element);
      }

      // Set up observer
      const observer = new MutationObserver((mutations, obs) => {
        const element = document.querySelector(selector);
        if (element) {
          obs.disconnect();
          resolve(element);
        }
      });

      // Start observing
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      // Set timeout
      setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Element ${selector} not found within ${timeout}ms`));
      }, timeout);
    });
  }

  /**
   * Sleep utility for waiting between actions
   * @param {number} ms Milliseconds to sleep
   * @returns {Promise<void>}
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ExampleProvider;
}

/*
 * CHECKLIST FOR NEW PROVIDER:
 * 
 * [ ] Implemented getName()
 * [ ] Implemented isSupported()
 * [ ] Implemented extractOrders()
 * [ ] Implemented extractOrderFromElement()
 * [ ] Tested parsePrice() with provider's currency format
 * [ ] Tested parseDate() with provider's date format
 * [ ] Updated cuisine keywords if needed
 * [ ] Added provider to ProviderFactory.js
 * [ ] Updated manifest.json host_permissions
 * [ ] Updated manifest.json content_scripts matches
 * [ ] Tested on actual provider website
 * [ ] Verified no console errors
 * [ ] Verified orders extracted correctly
 * [ ] Verified duplicate prevention works
 * [ ] Updated README.md with new provider
 */
