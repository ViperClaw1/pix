
# PixBook - Deployment Guide

This guide covers how to build and deploy your PixBook native app to the App Store and Google Play Store.

## Prerequisites

### For iOS
- Apple Developer Account ($99/year) - https://developer.apple.com/programs/
- macOS computer (for final submission, though builds can be done via Expo's cloud service)

### For Android
- Google Play Developer Account ($25 one-time) - https://play.google.com/console/signup

## Build Process Overview

Both iOS and Android builds are handled through Expo's build service (EAS Build). The builds happen in the cloud, so you don't need to set up Xcode or Android Studio locally.

## Configuration Checklist

Before building, ensure you've customized:

### 1. App Branding (app.json)
- [ ] App name
- [ ] Bundle identifier (iOS) / Package name (Android)
- [ ] App icon (1024x1024 PNG)
- [ ] Splash screen image and background color

### 2. Web App URL (app/config.ts)
- [ ] Update WEB_APP_URL to your web application
- [ ] Update INTERNAL_DOMAINS for proper link handling
- [ ] Update ASSOCIATED_DOMAIN for deep linking

### 3. Deep Linking (app.json)
- [ ] iOS: associatedDomains
- [ ] Android: intentFilters with your domain

## iOS Build & Deployment

### Step 1: Prepare Your Apple Developer Account
1. Create an App ID in Apple Developer Portal
   - Use the bundle identifier from app.json (com.pixbook.app)
   - Enable Associated Domains capability

2. Create an App Store Connect record
   - Go to https://appstoreconnect.apple.com
   - Create a new app
   - Fill in app information, screenshots, description

### Step 2: Configure Universal Links (Optional but Recommended)
Create an Apple App Site Association (AASA) file on your web server:

**File location:** https://pix-book.lovable.app/.well-known/apple-app-site-association

**File content:**
```json
{
  "applinks": {
    "apps": [],
    "details": [
      {
        "appID": "TEAM_ID.com.pixbook.app",
        "paths": ["*"]
      }
    ]
  }
}
```

Replace TEAM_ID with your Apple Team ID.

### Step 3: Build Process
The build is handled by Expo's cloud service. The platform will guide you through:
1. Signing in with your Apple Developer account
2. Generating or using existing certificates
3. Creating the build
4. Downloading the .ipa file or submitting directly to App Store Connect

### Step 4: TestFlight (Beta Testing)
1. Upload your build to App Store Connect
2. Add internal testers (up to 100)
3. Add external testers (up to 10,000) after App Review
4. Collect feedback and iterate

### Step 5: App Store Submission
1. Complete all App Store Connect information:
   - App name and subtitle
   - Description
   - Keywords
   - Screenshots (required sizes for all devices)
   - App icon
   - Privacy policy URL
   - Support URL

2. Submit for review
   - Review typically takes 1-3 days
   - Address any feedback from Apple

3. Release
   - Choose manual or automatic release
   - Monitor reviews and ratings

## Android Build & Deployment

### Step 1: Prepare Your Google Play Account
1. Create a Google Play Developer account
2. Pay the $25 one-time registration fee
3. Complete account verification

### Step 2: Configure App Links (Optional but Recommended)
Create a Digital Asset Links file on your web server:

**File location:** https://pix-book.lovable.app/.well-known/assetlinks.json

**File content:**
```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.pixbook.app",
    "sha256_cert_fingerprints": ["YOUR_SHA256_FINGERPRINT"]
  }
}]
```

You'll get the SHA256 fingerprint after your first build.

### Step 3: Build Process
The build is handled by Expo's cloud service. The platform will guide you through:
1. Generating or using existing keystore
2. Creating the build (.aab format for Play Store)
3. Downloading the build file

### Step 4: Google Play Console Setup
1. Create a new app in Google Play Console
2. Fill in store listing:
   - App name
   - Short description (80 characters)
   - Full description (4000 characters)
   - Screenshots (required for phone, tablet, and TV)
   - Feature graphic (1024x500)
   - App icon (512x512)

3. Set up content rating
   - Complete the questionnaire
   - Get your rating certificate

4. Set up pricing and distribution
   - Free or paid
   - Countries to distribute
   - Content guidelines acceptance

### Step 5: Release Tracks
Google Play offers multiple release tracks:

1. **Internal Testing** (up to 100 testers)
   - Instant availability
   - No review required
   - Great for quick testing

2. **Closed Testing** (Alpha/Beta)
   - Up to unlimited testers via email list or Google Groups
   - No review required
   - Good for larger beta programs

3. **Open Testing**
   - Anyone can join
   - Requires review
   - Good for public beta

4. **Production**
   - Full public release
   - Requires review (typically 1-3 days)
   - Staged rollout available (release to % of users)

### Step 6: Submit for Review
1. Upload your .aab file to chosen track
2. Complete all required information
3. Submit for review
4. Address any feedback from Google

## Post-Launch

### Monitoring
- **iOS:** App Store Connect Analytics
- **Android:** Google Play Console Statistics
- Monitor crash reports and user reviews

### Updates
When you need to update the app:
1. Update version number in app.json
2. Make your changes
3. Build new version
4. Submit to stores (same process as initial submission)

### Web App Updates
Since this is a WebView wrapper, most updates to your web app (https://pix-book.lovable.app/) will automatically appear in the mobile app without requiring a new app store submission. You only need to submit updates when:
- Changing native functionality
- Updating app metadata
- Changing permissions
- Updating the WebView URL

## Common Issues

### iOS Rejection Reasons
- Missing privacy policy
- Incomplete app information
- Crashes or bugs
- Guideline violations
- Missing functionality described in metadata

### Android Rejection Reasons
- Missing privacy policy
- Incorrect content rating
- Crashes or bugs
- Policy violations
- Missing required screenshots

## Support Resources

- **Expo Documentation:** https://docs.expo.dev/
- **Apple Developer:** https://developer.apple.com/support/
- **Google Play Console Help:** https://support.google.com/googleplay/android-developer/

## Timeline Estimates

### iOS
- Initial setup: 1-2 hours
- First build: 30-60 minutes
- TestFlight review: Instant
- App Store review: 1-3 days
- **Total to launch:** 2-5 days

### Android
- Initial setup: 1-2 hours
- First build: 30-60 minutes
- Internal testing: Instant
- Production review: 1-3 days
- **Total to launch:** 2-5 days

## Cost Summary

### One-Time Costs
- Apple Developer Account: $99/year
- Google Play Developer Account: $25 (one-time)

### Ongoing Costs
- Apple Developer Account renewal: $99/year
- Expo build service: Free tier available, paid plans for more builds
- Web hosting: Your existing hosting costs

## Next Steps

1. Review and customize all configuration files
2. Test thoroughly in development
3. Prepare app store assets (screenshots, descriptions, icons)
4. Set up developer accounts
5. Configure deep linking on your web server
6. Create your first build
7. Test with TestFlight (iOS) and Internal Testing (Android)
8. Submit for review
9. Launch! 🚀
