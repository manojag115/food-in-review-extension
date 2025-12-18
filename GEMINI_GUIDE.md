# Gemini Integration Guide

The Food Order Analyzer extension supports **two AI modes**:

## 🆓 Local AI (Default)
- **Model**: FLAN-T5-base (250M parameters)
- **Privacy**: 100% private, runs in your browser
- **Cost**: Free
- **Quality**: Good insights
- **Setup**: No configuration needed

## 🚀 Gemini (Optional)
- **Model**: Gemini Pro
- **Privacy**: Data sent to Google servers
- **Cost**: Free tier available (60 requests/min)
- **Quality**: Excellent insights
- **Setup**: Requires Google AI API key

## How to Use Gemini

### 1. Get a Gemini API Key

1. Visit https://makersuite.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key (starts with `AIza...`)

### 2. Configure the Extension

1. Click the extension icon
2. Click "⚙️ Settings"
3. Paste your API key in the input field
4. Click "💾 Save Settings"

### 3. Using the Extension

- With API key configured, all AI analysis will use Gemini
- To switch back to local AI, click "🗑️ Clear Key" in settings
- Current AI provider is shown at the bottom of settings page

## Cost & Rate Limits

### Free Tier
- **60 requests per minute**
- **1,500 requests per day**
- Perfect for personal use

Each analysis makes 3 API calls, so:
- **20 analyses per minute** maximum
- **500 analyses per day** maximum

### Paid Tier
If you need more:
- Visit Google Cloud Console
- Enable billing on your project
- Much higher rate limits available

## Privacy Considerations

⚠️ **Important**: When using Gemini, your order data is sent to Google's servers:
- Restaurant names
- Cuisine types
- Order frequencies
- Spending amounts

This data is processed according to [Google's Privacy Policy](https://policies.google.com/privacy).

## Comparison

| Feature | Local AI | Gemini |
|---------|----------|--------|
| **Privacy** | ✅ Complete | ⚠️ Data shared |
| **Cost** | ✅ Free | ✅ Free tier |
| **Quality** | ⭐⭐⭐ Good | ⭐⭐⭐⭐⭐ Excellent |
| **Speed** | Fast (after load) | Very fast |
| **Offline** | ✅ Works offline | ❌ Needs internet |
| **Setup** | None | API key required |
| **Rate Limits** | None | 60/min free |

## Troubleshooting

### "Invalid API key" error
- Verify your key starts with `AIza`
- Check that you copied the entire key
- Try generating a new key

### Analysis fails silently
- Check browser console for errors
- Verify you have internet connection
- Check you haven't exceeded rate limits (60/min)

### Rate limit exceeded
- Wait 1 minute before trying again
- Consider using local AI for frequent analyses
- Or upgrade to paid tier for higher limits

## Switching Between Modes

You can switch anytime:
1. **To Gemini**: Add API key in settings
2. **To Local**: Remove API key in settings

The extension automatically detects which mode to use on each analysis.
