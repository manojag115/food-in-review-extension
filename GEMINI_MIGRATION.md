# Gemini API Migration Summary

## Overview
This extension now uses **Google's Gemini Pro** API instead of OpenAI for cloud-based AI insights.

## What Changed

### 1. API Provider
- **Before**: OpenAI GPT-3.5-turbo
- **After**: Google Gemini Pro

### 2. API Key Format
- **Before**: `sk-...` (OpenAI)
- **After**: `AIza...` (Google AI)

### 3. Cost Structure
- **Before**: $0.002 per analysis (paid tier required)
- **After**: Free tier with 60 requests/minute

### 4. Files Updated
- ✅ `src/utils/healthAnalyzer-ai.js` - Core AI logic
- ✅ `settings.html` - UI text and links
- ✅ `settings.js` - API key validation and storage
- ✅ `manifest.json` - Host permissions
- ✅ `OPENAI_GUIDE.md` → `GEMINI_GUIDE.md` - Documentation

## Key Code Changes

### healthAnalyzer-ai.js
```javascript
// Constructor parameter
this.geminiKey = null;  // Previously: this.openAIKey
this.useGemini = false; // Previously: this.useOpenAI

// Storage key
'gemini_api_key'  // Previously: 'openai_api_key'

// API Endpoint
https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent
// Previously: https://api.openai.com/v1/chat/completions

// Request format
{
  contents: [{
    parts: [{ text: prompt }]
  }]
}
// Previously: { model: "gpt-3.5-turbo", messages: [...] }

// Response parsing
data.candidates[0].content.parts[0].text
// Previously: data.choices[0].message.content
```

### settings.html
- Updated all UI text references
- Changed API key link to Google AI Studio
- Updated pricing information

### manifest.json
```json
"host_permissions": [
  "https://generativelanguage.googleapis.com/*"
]
```

## Getting Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key (starts with `AIza`)
5. Paste it in the extension settings

## Rate Limits

### Free Tier (Default)
- **Requests**: 60 per minute
- **Tokens**: 32,000 per minute
- **Cost**: Free

### Paid Tier (Optional)
- Higher rate limits available
- Pay-as-you-go pricing

## Migration Checklist

- [x] Update API endpoint and authentication
- [x] Update request/response format
- [x] Update UI text and branding
- [x] Update API key validation
- [x] Update documentation
- [x] Update manifest permissions
- [x] Rebuild extension bundle
- [x] Test API integration

## Testing

After migration, test:
1. Settings page loads correctly
2. API key saves/loads properly
3. Gemini API calls succeed with valid key
4. Fallback to local model works without key
5. Error messages are clear

## Rollback Plan

If you need to revert to OpenAI:
1. Check git history for pre-migration state
2. Run `git revert <commit-hash>`
3. Rebuild: `npm run build`

## Documentation

See [GEMINI_GUIDE.md](GEMINI_GUIDE.md) for detailed setup and usage instructions.
