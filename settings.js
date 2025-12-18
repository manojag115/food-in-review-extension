/**
 * Settings Page Script
 * Handles OpenAI API key configuration
 */

const apiKeyInput = document.getElementById('apiKey');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const aiStatus = document.getElementById('aiStatus');

// Load saved API key on page load
document.addEventListener('DOMContentLoaded', loadSettings);

// Save API key
saveBtn.addEventListener('click', async () => {
  const apiKey = apiKeyInput.value.trim();
  
  if (apiKey && !apiKey.startsWith('AIza')) {
    alert('Invalid Gemini API key format. Keys should start with "AIza"');
    return;
  }

  try {
    await chrome.storage.local.set({ gemini_api_key: apiKey });
    
    saveBtn.textContent = '✅ Saved!';
    setTimeout(() => {
      saveBtn.textContent = '💾 Save Settings';
    }, 2000);
    
    updateStatus(apiKey);
  } catch (error) {
    console.error('Error saving API key:', error);
    alert('Failed to save settings. Please try again.');
  }
});

// Clear API key
clearBtn.addEventListener('click', async () => {
  if (confirm('Are you sure you want to remove your Gemini API key? This will switch back to the local AI model.')) {
    try {
      await chrome.storage.local.remove('gemini_api_key');
      apiKeyInput.value = '';
      
      clearBtn.textContent = '✅ Cleared!';
      setTimeout(() => {
        clearBtn.textContent = '🗑️ Clear Key';
      }, 2000);
      
      updateStatus(null);
    } catch (error) {
      console.error('Error clearing API key:', error);
      alert('Failed to clear settings. Please try again.');
    }
  }
});

// Load settings from storage
async function loadSettings() {
  try {
    const result = await chrome.storage.local.get(['gemini_api_key']);
    const apiKey = result.gemini_api_key || '';
    
    if (apiKey) {
      // Show masked version of key
      apiKeyInput.value = apiKey;
    }
    
    updateStatus(apiKey);
  } catch (error) {
    console.error('Error loading settings:', error);
  }
}

// Update AI status display
function updateStatus(apiKey) {
  if (apiKey) {
    aiStatus.className = 'ai-status openai';
    aiStatus.innerHTML = 'Currently using: <strong>Gemini Pro</strong> 🚀';
  } else {
    aiStatus.className = 'ai-status local';
    aiStatus.innerHTML = 'Currently using: <strong>Local AI (Free)</strong> 🔒';
  }
}
