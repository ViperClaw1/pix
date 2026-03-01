
/**
 * PixBook App Configuration
 * 
 * This file contains all the configurable settings for the app.
 * Update these values to customize the app for your needs.
 */

export const APP_CONFIG = {
  /**
   * The URL of your web application
   * This is the main URL that will be loaded in the WebView
   */
  WEB_APP_URL: "https://pix-book.lovable.app/",

  /**
   * App branding
   */
  BRANDING: {
    APP_NAME: "PixBook",
    APP_TAGLINE: "Your Digital Photo Book",
  },

  /**
   * WebView settings
   */
  WEBVIEW: {
    // Enable JavaScript execution
    JAVASCRIPT_ENABLED: true,
    
    // Enable DOM storage (localStorage, sessionStorage)
    DOM_STORAGE_ENABLED: true,
    
    // Enable cookies
    COOKIES_ENABLED: true,
    
    // Enable third-party cookies
    THIRD_PARTY_COOKIES_ENABLED: true,
    
    // Enable caching for better performance
    CACHE_ENABLED: true,
    
    // Allow inline media playback (videos, audio)
    INLINE_MEDIA_PLAYBACK: true,
    
    // Allow fullscreen video
    FULLSCREEN_VIDEO: true,
    
    // Allow back/forward navigation gestures (iOS)
    BACK_FORWARD_GESTURES: true,
  },

  /**
   * Navigation settings
   */
  NAVIGATION: {
    // Open external links in the system browser
    OPEN_EXTERNAL_LINKS_IN_BROWSER: true,
    
    // Domains that should stay within the WebView
    // Links to these domains will not open in external browser
    INTERNAL_DOMAINS: [
      "pix-book.lovable.app",
    ],
  },

  /**
   * Deep linking configuration
   */
  DEEP_LINKING: {
    // Custom URL scheme (e.g., pixbook://page)
    SCHEME: "pixbook",
    
    // Associated domain for universal links (iOS)
    ASSOCIATED_DOMAIN: "pix-book.lovable.app",
  },
};

/**
 * Helper function to check if a URL is internal
 */
export function isInternalUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return APP_CONFIG.NAVIGATION.INTERNAL_DOMAINS.some(domain => 
      urlObj.hostname === domain || urlObj.hostname.endsWith(`.${domain}`)
    );
  } catch {
    return false;
  }
}
