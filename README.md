# 🍽️ Food Order History Analyzer

A Chrome extension that uses **AI-powered analysis** to review your food delivery order history and provide intelligent insights into your spending habits, favorite restaurants, and health patterns.

## ✨ Features

- 🤖 **AI-Powered Insights**: Uses Transformers.js with flan-t5-base model for intelligent health analysis
- 📊 **Real-time Analysis**: Automatically scrapes and analyzes your order history
- 💰 **Spending Insights**: Track total spending, average order value, and monthly trends
- 🏆 **Favorites**: Discover your favorite restaurants and cuisines
- ❤️ **Health Score**: Get an AI-generated health score (0-100) based on your eating habits
- 🔍 **Smart Cuisine Detection**: AI automatically identifies cuisine types from restaurant names and menu items
- 💡 **Personalized Recommendations**: AI provides actionable health recommendations tailored to your habits
- ⚠️ **Health Concerns**: AI identifies specific concerns based on your ordering patterns
- 📈 **Eating Habits**: View patterns like orders per week and most active day
- 🔌 **Extensible**: Easily add support for new food delivery providers

## � Screenshots

### Extension Popup
<!-- Add screenshot of the main popup showing analytics here -->
![Extension Popup](images/popup.png)

### AI Health Insights
<!-- Add screenshot of AI-generated health insights here -->
![AI Health Insights](images/ai-insights.png)

### Order Analysis
<!-- Add screenshot of order analysis in action here -->
![Order Analysis](images/order-analysis.png)

## �🚀 Supported Platforms

- ✅ DoorDash
- ✅ Uber Eats

## 📦 Installation

### Prerequisites

```bash
npm install
```

### Build the Extension

The extension uses **Vite** to bundle the AI model for Chrome extension compatibility:

```bash
npm run build
```

This creates `dist/healthAnalyzer-ai.js` which includes the bundled Transformers.js library.

### Load in Chrome

1. Clone this repository:
   ```bash
   git clone https://github.com/manojag115/food-in-review-extension.git
   cd food-in-review-extension
   ```

2. Install dependencies and build:
   ```bash
   npm install
   npm run build
   ```

3. Open Chrome and navigate to `chrome://extensions/`

4. Enable "Developer mode" in the top right corner

5. Click "Load unpacked" and select the extension directory

6. The Food Order Analyzer extension icon should appear in your extensions toolbar

## 📱 Usage

1. **Navigate to your order history**:
   - For DoorDash: Go to https://www.doordash.com/orders/
   - For Uber Eats: Go to https://www.ubereats.com/orders/

2. **Wait for automatic analysis**:
   - The extension will automatically start analyzing your orders
   - You'll see a status indicator in the top-right corner
   - A blue "📊 Analyze Orders" button will appear at the bottom-right

3. **View your AI-powered insights**:
   - Click the extension icon in your toolbar
   - View detailed analytics including:
     - **AI Health Insights** (🤖):
       - Personalized health assessment
       - AI-generated concerns based on your habits
       - Actionable recommendations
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

## 🧠 AI Technology

### Models Used

The extension uses **Transformers.js** to run AI models directly in your browser:

- **Model**: `Xenova/flan-t5-base` (250M parameters)
- **Type**: Text-to-text generation
- **Purpose**: Generate personalized health insights, recommendations, and cuisine classification
- **Privacy**: Runs entirely locally in your browser - no data sent to external servers

### AI Features

1. **Smart Cuisine Detection**
   - AI analyzes restaurant names and menu items to determine cuisine type
   - Supports 15+ cuisine categories
   - Falls back to keyword matching if AI unavailable

2. **Health Insights Generation**
   - AI generates personalized concerns based on:
     - Order frequency (recommended: 2-3 times/week)
     - Cuisine diversity
     - Average spending
     - Nutritional balance
   
3. **Personalized Recommendations**
   - AI provides actionable suggestions like:
     - Meal prep strategies
     - Healthier cuisine choices
     - Portion control tips
     - Cooking frequency improvements

4. **Dynamic Assessment**
   - AI evaluates your overall ordering habits
   - Provides constructive feedback
   - Includes specific metrics and context

### Performance

- **First Load**: ~2-3 seconds (model downloads ~250MB, cached by browser)
- **Subsequent Loads**: Instant (model cached)
- **Analysis Time**: ~1-2 seconds per AI insight generation

### AI in Action

<!-- Add screenshot showing AI-generated insights (concerns, recommendations, score explanation) -->
![AI Generated Insights](images/ai-insights.png)

<!-- Add screenshot of settings page (optional Gemini API configuration) -->
![Settings Page](images/settings-page.png)

## 🏗️ Architecture

### Extensible Provider System

The extension uses a provider-based architecture that makes it easy to add support for new food delivery platforms:

```
src/
├── providers/
│   ├── BaseProvider.js       # Abstract base class for all providers
│   ├── DoorDashProvider.js   # DoorDash implementation (with AI cuisine detection)
│   ├── UberEatsProvider.js   # Uber Eats implementation
│   └── ProviderFactory.js    # Provider management
└── utils/
    ├── analytics.js           # Analytics engine with AI integration
    ├── healthAnalyzer.js      # Static health analyzer (fallback)
    ├── healthAnalyzer-ai.js   # AI-powered health analyzer (Transformers.js)
    └── storage.js             # Chrome storage wrapper
```

### Build System

- **Vite**: Bundles the AI model and dependencies for Chrome extension compatibility
- **Configuration**: `vite.config.js` creates IIFE bundle at `dist/healthAnalyzer-ai.js`
- **Output**: Single 815KB bundled file (models downloaded separately at runtime)

### Chrome Extension CSP

The extension requires specific Content Security Policy settings to run WebAssembly (needed for AI models):

```json
{
  "content_security_policy": {
    "extension_pages": "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'"
  }
}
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

## 📊 Analytics

### AI Health Score Calculation

The health score (0-100) combines calculated metrics with AI-generated insights:

**Calculated Components:**
- **Cuisine Diversity** (40 points): More diverse cuisine choices = higher score
- **Order Frequency** (40 points): Less frequent ordering = higher score (2-3x/week is optimal)
- **Average Order Value** (20 points): Lower average value = higher score

**AI Enhancement:**
- Personalized concerns based on your specific patterns
- Context-aware recommendations considering your habits
- Natural language assessment explaining the score

### Statistics Provided

- Total spending across all orders
- Average order value
- Total number of orders
- Orders per week (with AI context on healthy frequency)
- Most active ordering day
- Top 5 favorite restaurants (by order count)
- Top 5 favorite cuisines (by order count)
- AI-generated health concerns (2-3 specific issues)
- AI-generated recommendations (3 actionable suggestions)
- AI assessment with context and metrics

## 🔒 Privacy

- **100% Local Processing**: All AI analysis runs in your browser using WebAssembly
- **No External Servers**: No data is sent to external servers or APIs
- **Chrome Storage Only**: Order data stored locally using Chrome's Storage API
- **On-Demand Extraction**: Order data only extracted when you visit order history pages
- **User Control**: Clear all data anytime using the "Clear Data" button
- **Open Source**: Full transparency - review the code yourself

## 🛠️ Development

### Project Structure

```
food-in-review-extension/
├── manifest.json            # Chrome extension manifest (v3)
├── content.js               # Content script (runs on order pages)
├── background.js            # Background service worker
├── popup.html               # Extension popup UI
├── popup.js                 # Popup logic with AI display
├── popup.css                # Popup styles (including AI insights section)
├── vite.config.js           # Vite bundler configuration
├── package.json             # Dependencies (@xenova/transformers, vite)
├── icons/                   # Extension icons
├── dist/                    # Build output
│   └── healthAnalyzer-ai.js # Bundled AI module (815KB)
├── src/
│   ├── providers/           # Provider implementations
│   │   ├── BaseProvider.js
│   │   ├── DoorDashProvider.js
│   │   ├── UberEatsProvider.js
│   │   └── ProviderFactory.js
│   └── utils/               # Utility modules
│       ├── analytics.js
│       ├── healthAnalyzer.js
│       ├── healthAnalyzer-ai.js  # AI implementation (source)
│       └── storage.js
├── README.md
├── INSTALLATION.md
├── QUICKSTART.md
├── TESTING.md
└── IMPLEMENTATION_SUMMARY.md
```

### Development Workflow

1. **Make changes** to source files
2. **Rebuild** if you modified `healthAnalyzer-ai.js`:
   ```bash
   npm run build
   ```
3. **Reload extension** in `chrome://extensions/` (click refresh icon)
4. **Test** on actual order history pages

### Key Dependencies

```json
{
  "@xenova/transformers": "^2.17.2",  // Browser-based ML models
  "vite": "^7.3.0"                     // Bundler for Chrome extension
}
```

## 🐛 Troubleshooting

### Orders not being extracted

- Make sure you're on the actual order history page (not just the homepage)
- Scroll down to load more orders before clicking "Analyze Orders"
- Check the browser console for error messages (F12 → Console)

### AI insights not appearing

- Wait 2-3 seconds on first load (model is downloading and caching)
- Check browser console for WebAssembly errors
- Ensure you're using a recent version of Chrome (v90+)
- Try refreshing the extension

### Health score seems incorrect

- The health score combines calculated metrics with AI assessment
- More orders = more accurate analysis
- Visit order history pages multiple times to capture all orders
- AI provides context in the scoreExplanation field

### Extension not appearing

- Make sure Developer mode is enabled in `chrome://extensions/`
- Run `npm run build` to create the AI bundle
- Check that `dist/healthAnalyzer-ai.js` exists
- Try reloading the extension
- Check that all files are in the correct location

### Build errors

- Run `npm install` to ensure dependencies are installed
- Make sure Node.js v16+ is installed
- Check that vite.config.js is present
- Clear node_modules and reinstall if needed

## 🤝 Contributing

Contributions are welcome! Areas for contribution:

1. **New Providers**: Add support for more food delivery platforms
2. **AI Improvements**: Enhance prompts or add new AI features
3. **UI Enhancements**: Improve the popup design and UX
4. **Testing**: Add automated tests for providers and analytics

### Adding a New Provider

1. Fork the repository
2. Create a new provider class following the BaseProvider interface
3. Optionally use AI for cuisine detection (see DoorDashProvider.js)
4. Add tests for your provider
5. Update manifest.json with new domains
6. Submit a pull request

## 📄 License

MIT License - feel free to use and modify as needed

## 👨‍💻 Author

Manoj AG

## 🙏 Acknowledgments

- [Transformers.js](https://huggingface.co/docs/transformers.js) by Hugging Face for browser-based AI
- [Google FLAN-T5](https://huggingface.co/google/flan-t5-base) model for text generation
- Chrome Extensions API documentation
- Food delivery platforms for providing order history features

## 🔗 Related Documentation

- [INSTALLATION.md](INSTALLATION.md) - Detailed installation guide
- [QUICKSTART.md](QUICKSTART.md) - Quick start guide for users
- [TESTING.md](TESTING.md) - Testing instructions
- [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) - Technical implementation details