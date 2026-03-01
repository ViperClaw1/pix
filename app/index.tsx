
import React, { useRef, useState, useCallback, useEffect } from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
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

  useEffect(() => {
    console.log('Checking if permissions have been requested...');
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    const requested = await hasRequestedPermissions();
    console.log('Permissions previously requested:', requested);
    
    if (!requested) {
      console.log('First launch detected - showing permissions modal');
      setShowPermissionsModal(true);
    }
  };

  const handlePermissionsComplete = (results: PermissionStatus) => {
    console.log('Permissions modal completed with results:', results);
    setShowPermissionsModal(false);
  };

  const handleNavigationStateChange = useCallback((navState: any) => {
    console.log("Navigation state changed:", navState.url, "Loading:", navState.loading);
    setCanGoBack(navState.canGoBack);
    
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
  }, []);

  const handleLoadEnd = useCallback(() => {
    console.log("WebView load ended");
    setIsLoading(false);
  }, []);

  const handleError = useCallback((syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.error("WebView error:", nativeEvent);
    // CRITICAL: Dismiss loading indicator on error to prevent infinite loading
    setIsLoading(false);
  }, []);

  return (
    <SafeAreaView 
      style={[styles.container, { backgroundColor: colors.background }]} 
      edges={['top']}
    >
      <View style={styles.webViewContainer}>
        <WebView
          ref={webViewRef}
          source={{ uri: APP_CONFIG.WEB_APP_URL }}
          style={styles.webView}
          onNavigationStateChange={handleNavigationStateChange}
          onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
          onLoadStart={handleLoadStart}
          onLoadEnd={handleLoadEnd}
          onError={handleError}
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
          // Android-specific optimizations
          androidHardwareAccelerationDisabled={false}
          androidLayerType="hardware"
        />
        {isLoading && (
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
});
