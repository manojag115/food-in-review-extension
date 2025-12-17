/**
 * Content Script
 * Runs on food delivery order history pages to scrape order data
 */

// Load required scripts
const scripts = [
  'src/providers/BaseProvider.js',
  'src/providers/DoorDashProvider.js',
  'src/providers/UberEatsProvider.js',
  'src/providers/ProviderFactory.js',
  'src/utils/storage.js'
];

// Create a status indicator
function createStatusIndicator() {
  const indicator = document.createElement('div');
  indicator.id = 'food-order-analyzer-status';
  indicator.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #4CAF50;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    z-index: 10000;
    font-family: Arial, sans-serif;
    font-size: 14px;
    display: none;
  `;
  document.body.appendChild(indicator);
  return indicator;
}

// Show status message
function showStatus(message, type = 'info') {
  const indicator = document.getElementById('food-order-analyzer-status') || createStatusIndicator();
  indicator.textContent = message;
  indicator.style.display = 'block';
  
  // Set color based on type
  if (type === 'success') {
    indicator.style.background = '#4CAF50';
  } else if (type === 'error') {
    indicator.style.background = '#f44336';
  } else if (type === 'processing') {
    indicator.style.background = '#2196F3';
  } else {
    indicator.style.background = '#FF9800';
  }
  
  // Auto-hide after 5 seconds for success/error
  if (type === 'success' || type === 'error') {
    setTimeout(() => {
      indicator.style.display = 'none';
    }, 5000);
  }
}

// Hide status message
function hideStatus() {
  const indicator = document.getElementById('food-order-analyzer-status');
  if (indicator) {
    indicator.style.display = 'none';
  }
}

// Main extraction function
async function extractOrderData() {
  try {
    showStatus('🔍 Analyzing order history...', 'processing');
    
    const factory = new ProviderFactory();
    const provider = factory.getCurrentProvider();
    
    if (!provider) {
      showStatus('⚠️ This page is not supported. Please navigate to your order history.', 'error');
      return;
    }
    
    console.log(`Found provider: ${provider.getName()}`);
    showStatus(`📊 Extracting orders from ${provider.getName()}...`, 'processing');
    
    // Extract orders
    const orders = await provider.extractOrders();
    
    if (orders.length === 0) {
      showStatus('⚠️ No orders found on this page.', 'error');
      return;
    }
    
    console.log(`Extracted ${orders.length} orders:`, orders);
    
    // Save to storage
    const allOrders = await StorageManager.addOrders(orders);
    
    showStatus(`✅ Successfully analyzed ${orders.length} orders! Total: ${allOrders.length}`, 'success');
    
    // Notify background script
    chrome.runtime.sendMessage({
      type: 'ORDERS_EXTRACTED',
      count: orders.length,
      totalCount: allOrders.length
    });
    
  } catch (error) {
    console.error('Error extracting orders:', error);
    showStatus(`❌ Error: ${error.message}`, 'error');
  }
}

// Add a button to manually trigger extraction
function addExtractButton() {
  // Check if button already exists
  if (document.getElementById('food-analyzer-extract-btn')) {
    return;
  }
  
  const button = document.createElement('button');
  button.id = 'food-analyzer-extract-btn';
  button.textContent = '📊 Analyze Orders';
  button.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: #2196F3;
    color: white;
    border: none;
    padding: 12px 24px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    cursor: pointer;
    z-index: 10000;
    font-family: Arial, sans-serif;
    font-size: 14px;
    font-weight: bold;
  `;
  
  button.addEventListener('click', extractOrderData);
  button.addEventListener('mouseenter', () => {
    button.style.background = '#1976D2';
  });
  button.addEventListener('mouseleave', () => {
    button.style.background = '#2196F3';
  });
  
  document.body.appendChild(button);
}

// Initialize
function init() {
  console.log('Food Order Analyzer: Content script loaded');
  
  // Wait for page to fully load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => {
        addExtractButton();
        // Auto-extract after 2 seconds
        setTimeout(extractOrderData, 2000);
      }, 1000);
    });
  } else {
    setTimeout(() => {
      addExtractButton();
      // Auto-extract after 2 seconds
      setTimeout(extractOrderData, 2000);
    }, 1000);
  }
}

// Listen for messages from popup or background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'EXTRACT_ORDERS') {
    extractOrderData();
    sendResponse({ status: 'started' });
  }
  return true;
});

// Start
init();
