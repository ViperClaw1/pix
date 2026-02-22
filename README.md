
# PixBook - Native Mobile App

A native iOS and Android wrapper for the PixBook web application (https://pix-book.lovable.app/).

## Features

- ✅ Full-screen WebView wrapper
- ✅ iOS and Android support
- ✅ Deep linking and universal links
- ✅ Back/forward navigation gestures
- ✅ Splash screen with branding
- ✅ Status bar theme matching
- ✅ Loading indicators
- ✅ External link handling
- ✅ Cookie and storage support
- ✅ Media playback support

## App Configuration

### Branding
- **App Name:** PixBook
- **Bundle ID (iOS):** com.pixbook.app
- **Package Name (Android):** com.pixbook.app
- **Web App URL:** https://pix-book.lovable.app/

### Permissions
- **iOS:** Automatic (WebView handles permissions)
- **Android:** INTERNET, ACCESS_NETWORK_STATE

### Deep Linking
The app supports deep linking to open specific pages:
- **iOS:** Associated domain configured for pix-book.lovable.app
- **Android:** Intent filters configured for https://pix-book.lovable.app/*
- **Custom scheme:** pixbook://

## Project Structure

```
app/
├── _layout.tsx          # Root layout with theme and navigation
├── index.tsx            # Main WebView screen
└── +not-found.tsx       # 404 error screen

assets/
├── images/              # App icons and splash screens
└── fonts/               # Custom fonts

app.json                 # Expo configuration
```

## Development

### Prerequisites
- Node.js 18+ installed
- Expo CLI installed globally
- iOS: Xcode 15+ (macOS only)
- Android: Android Studio with SDK 34+

### Running the App

The app is already running in development mode. You can:

1. **iOS Simulator:** Scan the QR code with the Camera app or open in Expo Go
2. **Android Emulator:** Scan the QR code with Expo Go or press 'a' in terminal
3. **Physical Device:** Install Expo Go and scan the QR code

### Making Changes

#### Update Web App URL
Edit `app/index.tsx` and change the `WEB_APP_URL` constant:
```typescript
const WEB_APP_URL = "https://your-new-url.com/";
```

#### Update App Branding
Edit `app.json`:
```json
{
  "expo": {
    "name": "Your App Name",
    "slug": "your-app-slug",
    "ios": {
      "bundleIdentifier": "com.yourcompany.yourapp"
    },
    "android": {
      "package": "com.yourcompany.yourapp"
    }
  }
}
```

#### Replace App Icon
Replace `assets/images/natively-dark.png` with your app icon (1024x1024 PNG)

#### Update Splash Screen
Edit `app.json` splash configuration:
```json
{
  "splash": {
    "image": "./assets/images/your-splash.png",
    "resizeMode": "contain",
    "backgroundColor": "#FFFFFF"
  }
}
```

## Building for Production

### iOS (.ipa)

**Requirements:**
- Apple Developer Account ($99/year)
- macOS with Xcode installed

**Steps:**
1. Configure your Apple Developer account in Expo
2. The build will be created using Expo's build service
3. Submit to App Store Connect for TestFlight or App Store release

**Note:** Building iOS apps requires running build commands which are handled by the Expo platform.

### Android (.aab / .apk)

**Requirements:**
- Google Play Developer Account ($25 one-time)

**Steps:**
1. Configure your Google Play account in Expo
2. The build will be created using Expo's build service
3. Upload to Google Play Console for internal testing or production release

**Note:** Building Android apps requires running build commands which are handled by the Expo platform.

## Testing

### Emulators
- **iOS:** The app runs in iOS Simulator (included with Xcode)
- **Android:** The app runs in Android Emulator (included with Android Studio)

### Physical Devices
- Install Expo Go from App Store / Play Store
- Scan the QR code shown in the development server
- The app will load on your device

## Configuration Notes

### Deep Linking Setup

**iOS Universal Links:**
- Configured in `app.json` under `ios.associatedDomains`
- Requires Apple App Site Association (AASA) file on your web server
- Place at: https://pix-book.lovable.app/.well-known/apple-app-site-association

**Android App Links:**
- Configured in `app.json` under `android.intentFilters`
- Requires Digital Asset Links file on your web server
- Place at: https://pix-book.lovable.app/.well-known/assetlinks.json

### WebView Features

The WebView is configured with:
- JavaScript enabled
- DOM storage enabled
- Cookies enabled (including third-party)
- Inline media playback
- Fullscreen video support
- Back/forward gesture navigation (iOS)
- Mixed content allowed
- Cache enabled for performance

### Status Bar

The status bar automatically matches the system theme:
- Light mode: Dark text on light background
- Dark mode: Light text on dark background

## Troubleshooting

### WebView not loading
- Check internet connection
- Verify the WEB_APP_URL is correct and accessible
- Check console logs for error messages

### Deep links not working
- Verify the domain configuration in app.json
- Ensure AASA/assetlinks files are properly configured on your web server
- Test with the custom scheme first (pixbook://)

### Build issues
- Ensure all dependencies are installed
- Check that app.json configuration is valid
- Verify bundle identifiers are unique and properly formatted

## Support

For issues or questions:
1. Check the console logs in the app (use read_frontend_logs)
2. Verify the web app is accessible in a regular browser
3. Test deep linking with the custom scheme first

## License

This is a wrapper application for PixBook. All rights to the web application content belong to the original creators.
