# Testing Guide

This guide helps you test the Food Order History Analyzer extension.

## Prerequisites

- Google Chrome browser
- A DoorDash or Uber Eats account with order history
- Extension installed (see INSTALLATION.md)

## Manual Testing Steps

### 1. Test Extension Installation

- [ ] Extension appears in `chrome://extensions/`
- [ ] Extension icon visible in toolbar
- [ ] No errors in extension card
- [ ] Clicking icon opens popup

### 2. Test Popup (No Data State)

- [ ] Click extension icon before visiting any order pages
- [ ] Should see "No Orders Yet" message
- [ ] Should see list of supported sites
- [ ] Empty icon (📭) should be visible

### 3. Test DoorDash Provider

1. Navigate to https://www.doordash.com/
2. Log in to your account
3. Go to your order history: https://www.doordash.com/orders/
4. Observe:
   - [ ] Status indicator appears in top-right
   - [ ] Blue "📊 Analyze Orders" button appears in bottom-right
   - [ ] Auto-analysis starts after 2 seconds
   - [ ] Status shows "🔍 Analyzing order history..."
   - [ ] Status changes to "✅ Successfully analyzed X orders!"
5. Click the "📊 Analyze Orders" button manually:
   - [ ] Re-analyzes orders
   - [ ] Shows success message

### 4. Test Uber Eats Provider

1. Navigate to https://www.ubereats.com/
2. Log in to your account
3. Go to your order history: https://www.ubereats.com/orders/
4. Observe same behaviors as DoorDash test above

### 5. Test Popup (With Data)

After analyzing orders:
1. Click extension icon
2. Verify the following sections appear:
   - [ ] Summary cards (Total Spent, Total Orders, Avg Order, Health Score)
   - [ ] Eating Habits section
   - [ ] Favorite Restaurants section (top 5)
   - [ ] Favorite Cuisines section (top 5)
   - [ ] Refresh and Clear buttons

### 6. Test Analytics Accuracy

Verify displayed data makes sense:
- [ ] Total Spent matches approximate real spending
- [ ] Total Orders count is reasonable
- [ ] Average Order is Total Spent / Total Orders
- [ ] Health Score is between 0-100
- [ ] Favorite restaurants appear multiple times in your history
- [ ] Cuisines detected correctly

### 7. Test Refresh Function

1. Click "🔄 Refresh Data" in popup
2. Verify:
   - [ ] Button text changes to "🔄 Refreshing..."
   - [ ] Data reloads
   - [ ] Same data appears (no new orders)

### 8. Test Clear Function

1. Click "🗑️ Clear Data" in popup
2. Verify:
   - [ ] Confirmation dialog appears
   - [ ] Click "Cancel" - data remains
3. Click again and confirm:
   - [ ] Data is cleared
   - [ ] Popup shows "No Orders Yet" state

### 9. Test Multiple Sessions

1. Clear data
2. Visit order history and analyze
3. Note the order count (e.g., 5 orders)
4. Visit order history again (maybe scroll to load more)
5. Click "📊 Analyze Orders" again
6. Open popup
7. Verify:
   - [ ] Total orders increased (duplicates avoided)
   - [ ] New orders added to analytics

### 10. Test Error Handling

1. Visit https://www.doordash.com/ (not order history)
2. Verify:
   - [ ] No analyze button appears
   - [ ] Or error message: "This page is not supported"

### 11. Test Badge Indicator

1. Visit order history page
2. Look at extension icon badge
3. Verify:
   - [ ] Badge shows "!" when on order page (before analysis)
   - [ ] Badge shows order count after successful analysis
   - [ ] Badge color is orange/green appropriately

### 12. Test Browser Console

1. Open DevTools (F12)
2. Go to Console tab
3. Visit order history page
4. Verify:
   - [ ] No errors appear
   - [ ] Logs show provider detected
   - [ ] Logs show orders extracted
   - [ ] Orders data structure looks correct

## Automated Testing Notes

For developers wanting to add automated tests:

### Unit Tests Needed
- `BaseProvider` - abstract class behavior
- `DoorDashProvider` - order extraction logic
- `UberEatsProvider` - order extraction logic
- `AnalyticsEngine` - all calculation methods
- `StorageManager` - storage operations

### Integration Tests Needed
- Content script injection
- Message passing between components
- Storage persistence
- Provider detection

### E2E Tests Needed
- Full flow from page visit to analytics display
- Data persistence across sessions
- Multiple provider support

## Known Limitations

The following are expected behaviors, not bugs:

1. **Item Prices**: Individual item prices may not be accurate on Uber Eats (platform limitation)
2. **Estimates**: Tax, delivery fee, and tip are estimated (not always available in DOM)
3. **Date Parsing**: Some date formats may not parse correctly
4. **Cuisine Detection**: Based on keywords, may not be 100% accurate
5. **Scrolling**: Only visible orders are extracted (need to scroll first)
6. **DOM Changes**: Provider website changes may break scraping

## Performance Benchmarks

Expected performance:
- Page load detection: < 1 second
- Order extraction (10 orders): 2-5 seconds
- Order extraction (50 orders): 10-20 seconds
- Analytics calculation: < 100ms
- Popup load: < 500ms

## Reporting Issues

When reporting issues, include:
1. Chrome version
2. Extension version
3. Provider (DoorDash/Uber Eats)
4. Steps to reproduce
5. Browser console errors
6. Screenshots if applicable

## Success Criteria

The extension is working correctly if:
- ✅ Orders are extracted from supported platforms
- ✅ Analytics calculations are accurate
- ✅ Data persists across browser sessions
- ✅ No errors in browser console
- ✅ UI is responsive and displays correctly
- ✅ Privacy is maintained (no external requests)
