
import React, { useRef, useState, useCallback, useEffect } from "react";
import { View, StyleSheet, ActivityIndicator, Text, TouchableOpacity } from "react-native";
import { WebView } from "react-native-webview";
import { useTheme } from "@react-navigation/native";
import * as Linking from "expo-linking";
import { SafeAreaView } from "react-native-safe-area-context";
import { APP_CONFIG, isInternalUrl } from "./config";
import PermissionsModal from "../components/PermissionsModal";
import { hasRequestedPermissions, PermissionStatus } from "../utils/permissions";

export default function HomeScreen() {
  const { colors } = useTheme();
  const webViewRef = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if permissions have been requested on first launch
  useEffect(() => {
    const checkPermissions = async () => {
      console.log("Checking if permissions have been requested...");
      const hasRequested = await hasRequestedPermissions();
      
      if (!hasRequested) {
        console.log("First launch detected - showing permissions modal");
        setShowPermissionsModal(true);
      } else {
        console.log("Permissions already requested on previous launch");
      }
    };
    
    checkPermissions();
  }, []);

  const handlePermissionsComplete = useCallback((results: PermissionStatus) => {
    console.log("Permissions request completed:", results);
    setShowPermissionsModal(false);
    
    // Log which permissions were granted
    const grantedPermissions = Object.entries(results)
      .filter(([_, granted]) => granted)
      .map(([permission]) => permission);
    
    const deniedPermissions = Object.entries(results)
      .filter(([_, granted]) => !granted)
      .map(([permission]) => permission);
    
    if (grantedPermissions.length > 0) {
      console.log("Granted permissions:", grantedPermissions.join(", "));
    }
    
    if (deniedPermissions.length > 0) {
      console.log("Denied permissions:", deniedPermissions.join(", "));
    }
  }, []);

  const handleNavigationStateChange = useCallback((navState: any) => {
    console.log("Navigation state changed:", navState.url, "Loading:", navState.loading);
    setCanGoBack(navState.canGoBack);
    
    // Clear any previous errors on successful navigation
    if (navState.loading) {
      setError(null);
    }
    
    // CRITICAL FIX: For SPAs with client-side routing, onLoadEnd may not fire on Android
    // Use navState.loading to determine when navigation completes
    if (!navState.loading) {
      console.log("Navigation completed (via navState.loading)");
      setIsLoading(false);
    }
  }, []);

  const handleShouldStartLoadWithRequest = useCallback((request: any) => {
    console.log("Should start load with request:", request.url);
    
    // Allow navigation within internal domains
    if (isInternalUrl(request.url)) {
      return true;
    }

    // Handle external links
    if (APP_CONFIG.NAVIGATION.OPEN_EXTERNAL_LINKS_IN_BROWSER) {
      if (request.url.startsWith("http://") || request.url.startsWith("https://")) {
        console.log("Opening external URL in browser:", request.url);
        Linking.openURL(request.url);
        return false;
      }
    }

    return true;
  }, []);

  const handleLoadStart = useCallback(() => {
    console.log("WebView load started");
    setIsLoading(true);
    setError(null);
  }, []);

  const handleLoadEnd = useCallback(() => {
    console.log("WebView load ended");
    setIsLoading(false);
  }, []);

  const handleError = useCallback((syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.error("WebView error:", nativeEvent);
    console.error("Error details - Code:", nativeEvent.code, "Description:", nativeEvent.description);
    
    // CRITICAL: Dismiss loading indicator on error to prevent infinite loading
    setIsLoading(false);
    
    // Set error message for user display
    const errorMessage = `Failed to load: ${nativeEvent.description || 'Unknown error'}`;
    setError(errorMessage);
  }, []);

  const handleHttpError = useCallback((syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.error("WebView HTTP error:", nativeEvent);
    console.error("HTTP Status Code:", nativeEvent.statusCode);
    
    // Handle specific HTTP errors
    if (nativeEvent.statusCode === 520) {
      console.error("HTTP 520 error detected - Web server is returning an unknown error");
      setError("Server error (520). Please try again later.");
    } else if (nativeEvent.statusCode >= 500) {
      setError(`Server error (${nativeEvent.statusCode}). Please try again later.`);
    } else if (nativeEvent.statusCode >= 400) {
      setError(`Page not found (${nativeEvent.statusCode}).`);
    }
    
    setIsLoading(false);
  }, []);

  const handleRetry = useCallback(() => {
    console.log("User tapped retry button");
    setError(null);
    setIsLoading(true);
    webViewRef.current?.reload();
  }, []);

  const errorMessageText = error || "";

  return (
    <SafeAreaView 
      style={[styles.container, { backgroundColor: colors.background }]} 
      edges={['top']}
    >
      <View style={styles.webViewContainer}>
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={[styles.errorTitle, { color: colors.text }]}>
              Unable to Load
            </Text>
            <Text style={[styles.errorMessage, { color: colors.text }]}>
              {errorMessageText}
            </Text>
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: colors.primary }]}
              onPress={handleRetry}
              activeOpacity={0.8}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <WebView
            ref={webViewRef}
            source={{ uri: APP_CONFIG.WEB_APP_URL }}
            style={styles.webView}
            onNavigationStateChange={handleNavigationStateChange}
            onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
            onLoadStart={handleLoadStart}
            onLoadEnd={handleLoadEnd}
            onError={handleError}
            onHttpError={handleHttpError}
            startInLoadingState={true}
            javaScriptEnabled={APP_CONFIG.WEBVIEW.JAVASCRIPT_ENABLED}
            domStorageEnabled={APP_CONFIG.WEBVIEW.DOM_STORAGE_ENABLED}
            allowsBackForwardNavigationGestures={APP_CONFIG.WEBVIEW.BACK_FORWARD_GESTURES}
            sharedCookiesEnabled={APP_CONFIG.WEBVIEW.COOKIES_ENABLED}
            thirdPartyCookiesEnabled={APP_CONFIG.WEBVIEW.THIRD_PARTY_COOKIES_ENABLED}
            cacheEnabled={APP_CONFIG.WEBVIEW.CACHE_ENABLED}
            allowsInlineMediaPlayback={APP_CONFIG.WEBVIEW.INLINE_MEDIA_PLAYBACK}
            mediaPlaybackRequiresUserAction={false}
            allowsFullscreenVideo={APP_CONFIG.WEBVIEW.FULLSCREEN_VIDEO}
            mixedContentMode="always"
            originWhitelist={["*"]}
            // Android-specific optimizations for better performance
            androidHardwareAccelerationDisabled={false}
            androidLayerType="hardware"
            // Additional props to ensure proper loading
            incognito={false}
            cacheMode="LOAD_DEFAULT"
            // Ensure proper rendering
            scalesPageToFit={true}
            bounces={true}
          />
        )}
        {isLoading && !error && (
          <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        )}
      </View>
      
      <PermissionsModal
        visible={showPermissionsModal}
        onComplete={handlePermissionsComplete}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webViewContainer: {
    flex: 1,
    position: "relative",
  },
  webView: {
    flex: 1,
    backgroundColor: "transparent",
  },
  loadingContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  errorMessage: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 24,
    opacity: 0.7,
  },
  retryButton: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
});
