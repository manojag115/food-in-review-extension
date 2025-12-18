# AI-Powered Food Order Health Analyzer

## Setup Instructions

### Build the AI Module

1. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Build the AI analyzer**:
   ```bash
   npm run build
   ```
   
   This bundles `@xenova/transformers` into `dist/healthAnalyzer.js` which avoids CSP issues.

3. **Development mode** (auto-rebuild on changes):
   ```bash
   npm run dev
   ```

### How It Works

The AI health analyzer:
- Uses `@xenova/transformers` for intelligent analysis
- Bundled via Vite to work in Chrome extensions (no CSP violations)
- Falls back to static analysis if AI model fails to load
- Provides enhanced insights with emoji indicators (🔴 🟡 ✅)

### Files

- `src/utils/healthAnalyzer-ai.js` - Source file with AI logic
- `dist/healthAnalyzer.js` - Bundled output (loaded in popup)
- `vite.config.js` - Build configuration

### Usage

The extension automatically:
1. Tries to use AI-enhanced analysis (if model loads)
2. Falls back to static analysis if AI unavailable
3. Shows detailed insights with health scores

After building, reload the extension in Chrome to use the AI features!
