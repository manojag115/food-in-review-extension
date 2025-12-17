/**
 * Popup Script
 * Handles the popup UI and displays analytics
 */

// DOM Elements
let loadingEl, contentEl, emptyEl;
let totalSpentEl, totalOrdersEl, avgOrderEl, healthScoreEl;
let ordersPerWeekEl, mostActiveDayEl;
let favoriteRestaurantsEl, favoriteCuisinesEl;
let refreshBtn, clearBtn;

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  initElements();
  await loadData();
  initEventListeners();
});

// Initialize DOM element references
function initElements() {
  loadingEl = document.getElementById('loading');
  contentEl = document.getElementById('content');
  emptyEl = document.getElementById('empty');
  
  totalSpentEl = document.getElementById('totalSpent');
  totalOrdersEl = document.getElementById('totalOrders');
  avgOrderEl = document.getElementById('avgOrder');
  healthScoreEl = document.getElementById('healthScore');
  
  ordersPerWeekEl = document.getElementById('ordersPerWeek');
  mostActiveDayEl = document.getElementById('mostActiveDay');
  
  favoriteRestaurantsEl = document.getElementById('favoriteRestaurants');
  favoriteCuisinesEl = document.getElementById('favoriteCuisines');
  
  refreshBtn = document.getElementById('refreshBtn');
  clearBtn = document.getElementById('clearBtn');
}

// Initialize event listeners
function initEventListeners() {
  refreshBtn.addEventListener('click', async () => {
    refreshBtn.disabled = true;
    refreshBtn.textContent = '🔄 Refreshing...';
    await loadData();
    refreshBtn.disabled = false;
    refreshBtn.textContent = '🔄 Refresh Data';
  });
  
  clearBtn.addEventListener('click', async () => {
    if (confirm('Are you sure you want to clear all order data? This cannot be undone.')) {
      await clearData();
      await loadData();
    }
  });
}

// Load data from storage
async function loadData() {
  try {
    showLoading();
    
    const orders = await getStoredOrders();
    
    if (orders.length === 0) {
      showEmpty();
      return;
    }
    
    // Create analytics engine
    const analytics = new AnalyticsEngine(orders);
    
    // Update summary cards
    totalSpentEl.textContent = `$${analytics.getTotalSpending().toFixed(2)}`;
    totalOrdersEl.textContent = analytics.getTotalOrders();
    avgOrderEl.textContent = `$${analytics.getAverageOrderValue().toFixed(2)}`;
    healthScoreEl.textContent = analytics.getHealthScore();
    
    // Update eating habits
    const habits = analytics.getEatingHabits();
    ordersPerWeekEl.textContent = habits.ordersPerWeek;
    mostActiveDayEl.textContent = habits.mostActiveDay;
    
    // Update favorite restaurants
    const restaurants = analytics.getFavoriteRestaurants();
    renderList(favoriteRestaurantsEl, restaurants);
    
    // Update favorite cuisines
    const cuisines = analytics.getFavoriteCuisines();
    renderList(favoriteCuisinesEl, cuisines);
    
    showContent();
  } catch (error) {
    console.error('Error loading data:', error);
    showEmpty();
  }
}

// Get orders from Chrome storage
function getStoredOrders() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['orders'], (result) => {
      const orders = result.orders || [];
      // Convert date strings back to Date objects
      const processedOrders = orders.map(order => ({
        ...order,
        date: new Date(order.date)
      }));
      resolve(processedOrders);
    });
  });
}

// Clear all data
function clearData() {
  return new Promise((resolve) => {
    chrome.storage.local.set({ orders: [] }, () => {
      resolve();
    });
  });
}

// Render a list of items
function renderList(container, items) {
  container.innerHTML = '';
  
  if (items.length === 0) {
    container.innerHTML = '<p style="color: #999; font-size: 13px; text-align: center;">No data available</p>';
    return;
  }
  
  items.forEach(item => {
    const itemEl = document.createElement('div');
    itemEl.className = 'list-item';
    
    itemEl.innerHTML = `
      <div class="list-item-name">${item.name}</div>
      <div class="list-item-stats">
        <span class="list-item-count">${item.count} orders</span>
        <span class="list-item-spent">$${item.totalSpent.toFixed(2)}</span>
      </div>
    `;
    
    container.appendChild(itemEl);
  });
}

// Show loading state
function showLoading() {
  loadingEl.style.display = 'block';
  contentEl.style.display = 'none';
  emptyEl.style.display = 'none';
}

// Show content state
function showContent() {
  loadingEl.style.display = 'none';
  contentEl.style.display = 'block';
  emptyEl.style.display = 'none';
}

// Show empty state
function showEmpty() {
  loadingEl.style.display = 'none';
  contentEl.style.display = 'none';
  emptyEl.style.display = 'block';
}
