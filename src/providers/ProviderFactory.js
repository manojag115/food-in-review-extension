/**
 * Provider Factory
 * Manages all available providers and determines which one to use
 */
class ProviderFactory {
  constructor() {
    // Initialize all providers upfront since they are lightweight
    // and we need to check isSupported() on each page load
    this.providers = [
      new DoorDashProvider(),
      new UberEatsProvider()
    ];
  }

  /**
   * Get the appropriate provider for the current page
   * @returns {BaseProvider|null} Provider instance or null if no provider supports the page
   */
  getCurrentProvider() {
    for (const provider of this.providers) {
      if (provider.isSupported()) {
        return provider;
      }
    }
    return null;
  }

  /**
   * Get all registered providers
   * @returns {Array<BaseProvider>} Array of all providers
   */
  getAllProviders() {
    return this.providers;
  }

  /**
   * Add a new provider
   * @param {BaseProvider} provider Provider instance to add
   */
  addProvider(provider) {
    this.providers.push(provider);
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ProviderFactory;
}
