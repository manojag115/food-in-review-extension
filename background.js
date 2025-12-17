/**
 * Background Service Worker
 * Handles extension lifecycle and message passing
 */

// Listen for installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Food Order Analyzer installed!');
    // Initialize storage
    chrome.storage.local.set({ orders: [] });
  } else if (details.reason === 'update') {
    console.log('Food Order Analyzer updated!');
  }
});

// Listen for messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message);
  
  if (message.type === 'ORDERS_EXTRACTED') {
    // Update badge to show total order count
    chrome.action.setBadgeText({ 
      text: message.totalCount.toString() 
    });
    chrome.action.setBadgeBackgroundColor({ 
      color: '#4CAF50' 
    });
    
    sendResponse({ status: 'acknowledged' });
  }
  
  if (message.type === 'GET_ORDERS') {
    // Forward request to storage
    chrome.storage.local.get(['orders'], (result) => {
      sendResponse({ orders: result.orders || [] });
    });
    return true; // Will respond asynchronously
  }
  
  if (message.type === 'CLEAR_ORDERS') {
    // Clear all orders
    chrome.storage.local.set({ orders: [] }, () => {
      chrome.action.setBadgeText({ text: '' });
      sendResponse({ status: 'cleared' });
    });
    return true; // Will respond asynchronously
  }
  
  return true;
});

// Listen for tab updates to detect navigation to order history pages
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete') {
    const url = tab.url || '';
    
    // Check if it's an order history page
    if (url.includes('doordash.com/orders') || url.includes('ubereats.com/orders')) {
      // Update badge to indicate we're ready
      chrome.action.setBadgeText({ 
        tabId: tabId,
        text: '!' 
      });
      chrome.action.setBadgeBackgroundColor({ 
        tabId: tabId,
        color: '#FF9800' 
      });
    }
  }
});

console.log('Food Order Analyzer: Background service worker loaded');
