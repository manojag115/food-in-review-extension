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
      await this.waitForElement('[data-anchor-id*="OrderHistoryOrderItem"]', 5000);
      
      // Find all order items on the page
      const orderElements = Array.from(document.querySelectorAll('[data-anchor-id*="OrderHistoryOrderItem"]'));
      
      // Process orders in batches of 10
      const batchSize = 10;
      for (let i = 0; i < orderElements.length; i += batchSize) {
        const batch = orderElements.slice(i, i + batchSize);
        
        // Process batch in parallel
        const batchPromises = batch.map(async (orderElement) => {
          try {
            const order = await this.extractOrderFromElement(orderElement);
            return order;
          } catch (error) {
            console.error('Error extracting order:', error);
            return null;
          }
        });
        
        // Wait for all orders in batch to complete
        const batchResults = await Promise.all(batchPromises);
        
        // Add successful results to orders array
        batchResults.forEach(order => {
          if (order) {
            orders.push(order);
          }
        });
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
    // Extract restaurant name from the store link
    let restaurant = 'Unknown Restaurant';
    let cuisine = 'Other';
    const storeLink = element.querySelector('a[href*="/store/"]');
    
    if (storeLink) {
      // Get restaurant name from the span inside the link
      const restaurantSpan = storeLink.querySelector('span.Text-sc-1nn8hom-0');
      if (restaurantSpan) {
        restaurant = restaurantSpan.textContent.trim();
      }
      
      // Fetch additional store details from the store page
      const storeUrl = storeLink.getAttribute('href');
      const fullStoreUrl = storeUrl.startsWith('http') 
        ? storeUrl 
        : `https://www.doordash.com${storeUrl}`;
      
      try {
        const storeDetails = await this.fetchStoreDetails(fullStoreUrl);
        if (storeDetails && storeDetails.cuisine) {
          cuisine = storeDetails.cuisine;
        }
      } catch (error) {
        console.error('Error fetching store details:', error);
      }
    }

    // Extract date - look for the date section header above the order
    let orderDate = new Date();
    const dateSection = element.closest('[data-testid="OrdersCompletedSection"]');
    if (dateSection) {
      const dateSpan = dateSection.querySelector('span.Text-sc-1nn8hom-0');
      if (dateSpan) {
        const dateText = dateSpan.textContent.trim();
        orderDate = this.parseDate(dateText);
      }
    }

    // Extract order summary (price, item count, and order type)
    // Pattern: "$43.15 • 2 items • Personal"
    let total = 0;
    let itemCount = 0;
    const orderSummarySpans = element.querySelectorAll('span.Text-sc-1nn8hom-0');
    for (const span of orderSummarySpans) {
      const text = span.textContent.trim();
      // Look for pattern with price and items
      if (text.includes('$') && text.includes('items')) {
        const parts = text.split('•').map(p => p.trim());
        if (parts.length >= 2) {
          // First part should be the price
          total = this.parsePrice(parts[0]);
          // Second part should contain item count
          const itemMatch = parts[1].match(/(\d+)\s+items?/);
          if (itemMatch) {
            itemCount = parseInt(itemMatch[1]);
          }
        }
        break;
      }
    }

    // Extract item names
    // Pattern: "Palak Paneer • Channa Masala"
    const items = [];
    for (const span of orderSummarySpans) {
      const text = span.textContent.trim();
      // Look for item names (usually contains bullet points but no $ or "items")
      if (text.includes('•') && !text.includes('$') && !text.includes('items')) {
        const itemNames = text.split('•').map(name => name.trim());
        itemNames.forEach(name => {
          if (name) {
            items.push({
              name: name,
              quantity: 1, // Default quantity
              price: itemCount > 0 ? total / itemCount : 0 // Estimate price per item
            });
          }
        });
        break;
      }
    }

    // If no items found from the summary, create a placeholder
    if (items.length === 0 && itemCount > 0) {
      for (let i = 0; i < itemCount; i++) {
        items.push({
          name: 'Item ' + (i + 1),
          quantity: 1,
          price: total / itemCount
        });
      }
    }

    // If cuisine wasn't determined from store API, try to determine from restaurant name or items
    if (cuisine === 'Other') {
      cuisine = this.determineCuisine(restaurant, items);
    }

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
      deliveryFee: 0, // Not easily extractable from this view
      tip: 0, // Not easily extractable from this view
      total: total,
      provider: 'DoorDash'
    };
  }

  /**
   * Fetch store details from DoorDash store page
   */
  async fetchStoreDetails(storeUrl) {
    try {
      const response = await fetch(storeUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const html = await response.text();
      
      // Parse store details from HTML
      // DoorDash often embeds store data in JSON-LD or in script tags
      const storeDetails = this.parseStoreDetailsFromHtml(html);
      
      return storeDetails;
    } catch (error) {
      console.error('Error fetching store details from URL:', storeUrl, error);
      return null;
    }
  }

  /**
   * Parse store details from HTML response
   */
  parseStoreDetailsFromHtml(html) {
    const details = {
      name: null,
      cuisine: null
    };

    // Try to extract from JSON-LD schema
    const jsonLdMatch = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
    if (jsonLdMatch) {
      try {
        const jsonData = JSON.parse(jsonLdMatch[1]);
        if (jsonData.name) {
          details.name = jsonData.name;
        }
        if (jsonData.servesCuisine) {
          details.cuisine = Array.isArray(jsonData.servesCuisine) 
            ? jsonData.servesCuisine[0] 
            : jsonData.servesCuisine;
        }
      } catch (e) {
        console.error('Error parsing JSON-LD:', e);
      }
    }

    // Try to extract from Redux state or other embedded data
    const reduxMatch = html.match(/window\.__REDUX_STATE__\s*=\s*({.*?});/s);
    if (reduxMatch) {
      try {
        const reduxState = JSON.parse(reduxMatch[1]);
        // Navigate the Redux state to find store info
        // Structure may vary, adjust based on actual DoorDash page structure
        if (reduxState.storeInfo?.name) {
          details.name = reduxState.storeInfo.name;
        }
        if (reduxState.storeInfo?.cuisine) {
          details.cuisine = reduxState.storeInfo.cuisine;
        }
      } catch (e) {
        console.error('Error parsing Redux state:', e);
      }
    }

    // Try to extract from meta tags
    if (!details.name) {
      const titleMatch = html.match(/<title>(.*?)<\/title>/);
      if (titleMatch) {
        // Clean up title (often includes "Order Online | DoorDash")
        details.name = titleMatch[1].replace(/\s*\|\s*.*$/, '').trim();
      }
    }

    // Try to extract from Open Graph tags
    const ogTitleMatch = html.match(/<meta property="og:title" content="(.*?)"/);
    if (ogTitleMatch && !details.name) {
      details.name = ogTitleMatch[1].replace(/\s*\|\s*.*$/, '').trim();
    }

    return details;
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
    let date = new Date(cleanStr);
    
    // If date is invalid or year is missing, try to infer current year
    if (isNaN(date.getTime())) {
      // Try adding current year to the date string
      const currentYear = new Date().getFullYear();
      date = new Date(`${cleanStr} ${currentYear}`);
    }
    
    // If still invalid, return current date
    if (isNaN(date.getTime())) {
      return new Date();
    }
    
    // Check if parsed year is 2001 or 1970 (common defaults when year is missing)
    // This often happens when parsing dates like "December 15"
    if (date.getFullYear() === 2001 || date.getFullYear() === 1970) {
      const currentYear = new Date().getFullYear();
      date.setFullYear(currentYear);
    }
    
    return date;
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
