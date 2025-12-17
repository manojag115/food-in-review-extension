# 🍽️ Food Order History Analyzer

A Chrome extension that analyzes your food delivery order history to provide insights into your spending habits, favorite restaurants, and eating patterns.

## Features

- 📊 **Real-time Analysis**: Automatically scrapes and analyzes your order history
- 💰 **Spending Insights**: Track total spending, average order value, and monthly trends
- 🏆 **Favorites**: Discover your favorite restaurants and cuisines
- ❤️ **Health Score**: Get a health score based on your eating habits
- 📈 **Eating Habits**: View patterns like orders per week and most active day
- 🔌 **Extensible**: Easily add support for new food delivery providers

## Supported Platforms

- ✅ DoorDash
- ✅ Uber Eats

## Installation

### Install from Source

1. Clone this repository:
   ```bash
   git clone https://github.com/manojag115/food-in-review-extension.git
   cd food-in-review-extension
   ```

2. Open Chrome and navigate to `chrome://extensions/`

3. Enable "Developer mode" in the top right corner

4. Click "Load unpacked" and select the extension directory

5. The Food Order Analyzer extension icon should appear in your extensions toolbar

## Usage

1. **Navigate to your order history**:
   - For DoorDash: Go to https://www.doordash.com/orders/
   - For Uber Eats: Go to https://www.ubereats.com/orders/

2. **Wait for automatic analysis**:
   - The extension will automatically start analyzing your orders
   - You'll see a status indicator in the top-right corner
   - A blue "📊 Analyze Orders" button will appear at the bottom-right

3. **View your insights**:
   - Click the extension icon in your toolbar
   - View detailed analytics including:
     - Total spending
     - Total orders
     - Average order value
     - Health score (0-100)
     - Orders per week
     - Most active ordering day
     - Top 5 favorite restaurants
     - Top 5 favorite cuisines

4. **Refresh data**:
   - Click the "🔄 Refresh Data" button in the popup
   - Or revisit the order history page to scrape new orders

5. **Clear data**:
   - Click the "🗑️ Clear Data" button to reset all stored data

## Architecture

### Extensible Provider System

The extension uses a provider-based architecture that makes it easy to add support for new food delivery platforms:

```
src/
├── providers/
│   ├── BaseProvider.js       # Abstract base class for all providers
│   ├── DoorDashProvider.js   # DoorDash implementation
│   ├── UberEatsProvider.js   # Uber Eats implementation
│   └── ProviderFactory.js    # Provider management
└── utils/
    ├── analytics.js           # Analytics engine
    └── storage.js             # Chrome storage wrapper
```

### Adding a New Provider

To add support for a new food delivery platform:

1. Create a new provider class extending `BaseProvider`:

```javascript
class NewProvider extends BaseProvider {
  getName() {
    return 'New Provider';
  }

  isSupported() {
    // Return true if current page is supported
    return window.location.hostname === 'www.newprovider.com';
  }

  async extractOrders() {
    // Implement order extraction logic
    // Return array of order objects
  }
}
```

2. Register the provider in `ProviderFactory.js`:

```javascript
constructor() {
  this.providers = [
    new DoorDashProvider(),
    new UberEatsProvider(),
    new NewProvider()  // Add your provider
  ];
}
```

3. Add the domain to `manifest.json`:

```json
{
  "host_permissions": [
    "https://www.doordash.com/*",
    "https://www.ubereats.com/*",
    "https://www.newprovider.com/*"
  ],
  "content_scripts": [
    {
      "matches": [
        "https://www.doordash.com/orders/*",
        "https://www.ubereats.com/orders/*",
        "https://www.newprovider.com/orders/*"
      ]
    }
  ]
}
```

## Data Structure

Each order is stored with the following structure:

```javascript
{
  id: string,              // Unique identifier
  date: Date,              // Order date
  restaurant: string,      // Restaurant name
  cuisine: string,         // Cuisine type (Italian, Chinese, etc.)
  items: [                 // Array of ordered items
    {
      name: string,
      quantity: number,
      price: number
    }
  ],
  subtotal: number,        // Subtotal amount
  tax: number,             // Tax amount
  deliveryFee: number,     // Delivery fee
  tip: number,             // Tip amount
  total: number,           // Total amount
  provider: string         // Provider name (DoorDash, Uber Eats)
}
```

## Analytics

### Health Score Calculation

The health score (0-100) is calculated based on:
- **Cuisine Diversity** (40 points): More diverse cuisine choices = higher score
- **Order Frequency** (40 points): Less frequent ordering = higher score
- **Average Order Value** (20 points): Lower average value = higher score

### Statistics Provided

- Total spending across all orders
- Average order value
- Total number of orders
- Orders per week
- Most active ordering day
- Top 5 favorite restaurants (by order count)
- Top 5 favorite cuisines (by order count)
- Monthly spending trends

## Privacy

- All data is stored locally in your browser using Chrome's Storage API
- No data is sent to external servers
- Order data is only extracted when you visit order history pages
- You can clear all data at any time using the "Clear Data" button

## Development

### Project Structure

```
food-in-review-extension/
├── manifest.json           # Chrome extension manifest
├── content.js              # Content script (runs on order pages)
├── background.js           # Background service worker
├── popup.html              # Extension popup UI
├── popup.js                # Popup logic
├── popup.css               # Popup styles
├── icons/                  # Extension icons
├── src/
│   ├── providers/          # Provider implementations
│   └── utils/              # Utility modules
└── README.md
```

### Testing

1. Make changes to the code
2. Go to `chrome://extensions/`
3. Click the refresh icon on the extension card
4. Test on actual order history pages

## Troubleshooting

### Orders not being extracted

- Make sure you're on the actual order history page (not just the homepage)
- Scroll down to load more orders before clicking "Analyze Orders"
- Check the browser console for error messages (F12 → Console)

### Health score seems incorrect

- The health score is an estimate based on limited data
- More orders = more accurate health score
- Visit order history pages multiple times to capture all orders

### Extension not appearing

- Make sure Developer mode is enabled in `chrome://extensions/`
- Try reloading the extension
- Check that all files are in the correct location

## Contributing

Contributions are welcome! To add support for a new provider:

1. Fork the repository
2. Create a new provider class following the BaseProvider interface
3. Add tests for your provider
4. Submit a pull request

## License

MIT License - feel free to use and modify as needed

## Author

Manoj AG

## Acknowledgments

- Chrome Extensions API documentation
- Food delivery platforms for providing order history features