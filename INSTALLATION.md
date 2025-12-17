# Quick Installation Guide

## How to Install the Extension

1. **Download the Extension**
   - Clone or download this repository to your computer
   - Note the location of the `food-in-review-extension` folder

2. **Open Chrome Extensions Page**
   - Open Google Chrome
   - Go to `chrome://extensions/`
   - Or: Menu (⋮) → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner
   - This will show additional options

4. **Load the Extension**
   - Click the "Load unpacked" button
   - Navigate to and select the `food-in-review-extension` folder
   - Click "Select Folder"

5. **Verify Installation**
   - You should see "Food Order History Analyzer" in your extensions list
   - The extension icon should appear in your Chrome toolbar
   - If not visible, click the puzzle piece icon and pin it

## How to Use

### First Time Setup
1. Log in to DoorDash or Uber Eats
2. Navigate to your order history:
   - **DoorDash**: https://www.doordash.com/orders/
   - **Uber Eats**: https://www.ubereats.com/orders/

### Analyzing Orders
1. The extension will automatically start analyzing when you visit an order history page
2. You'll see:
   - A status indicator in the top-right (green = analyzing, red = error)
   - A blue "📊 Analyze Orders" button in the bottom-right
3. Wait for the analysis to complete
4. You'll see a success message when done

### Viewing Your Insights
1. Click the extension icon in your toolbar
2. View your analytics:
   - 💰 Total spending
   - 📦 Total orders
   - 📊 Average order value
   - ❤️ Health score
   - 📈 Eating habits
   - 🏆 Favorite restaurants
   - 🌍 Favorite cuisines

### Managing Data
- **Refresh**: Click "🔄 Refresh Data" to reload analytics
- **Clear**: Click "🗑️ Clear Data" to delete all stored data

## Tips for Best Results

1. **Scroll First**: Before clicking "Analyze Orders", scroll down to load more orders
2. **Multiple Sessions**: The extension stores all analyzed orders, so you can visit the page multiple times to capture more data
3. **Regular Updates**: Visit your order history pages periodically to keep data up-to-date

## Troubleshooting

### Extension Not Loading
- Make sure all files are in the folder
- Check that Developer mode is enabled
- Try clicking the "Reload" button (↻) on the extension card

### No Orders Extracted
- Ensure you're on the actual order history page
- Make sure you're logged in
- Try scrolling to load orders first
- Check browser console (F12) for errors

### Health Score Seems Wrong
- The score is calculated based on available data
- More orders = more accurate score
- Visit order history multiple times to capture all data

## Privacy & Security

- ✅ All data stored locally in your browser
- ✅ No external servers or data transmission
- ✅ You can clear data anytime
- ✅ Open source - review the code yourself

## Need Help?

If you encounter issues:
1. Check the browser console (F12 → Console tab)
2. Try reloading the extension
3. Clear data and re-analyze
4. Report issues on GitHub
