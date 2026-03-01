
import * as Location from 'expo-location';
import {
  getCameraPermissionsAsync,
  requestCameraPermissionsAsync,
} from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { Audio } from 'expo-audio';
import * as LocalAuthentication from 'expo-local-authentication';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** True when running inside Expo Go (push notifications are not supported in Expo Go on SDK 53+). */
const isExpoGo = (): boolean =>
  typeof Constants !== 'undefined' && Constants.appOwnership === 'expo';

const PERMISSIONS_REQUESTED_KEY = '@permissions_requested';

/** In-memory fallback when AsyncStorage native module is null (e.g. web or legacy storage unavailable). */
const memoryFallback: Record<string, string> = {};
const safeGetItem = async (key: string): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(key);
  } catch (e: any) {
    if (e?.message?.includes('Native module is null') || e?.message?.includes('legacy storage')) {
      return memoryFallback[key] ?? null;
    }
    throw e;
  }
};
const safeSetItem = async (key: string, value: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (e: any) {
    if (e?.message?.includes('Native module is null') || e?.message?.includes('legacy storage')) {
      memoryFallback[key] = value;
      return;
    }
    throw e;
  }
};

export interface PermissionStatus {
  location: boolean;
  camera: boolean;
  mediaLibrary: boolean;
  microphone: boolean;
  biometric: boolean;
  notifications: boolean;
}

export interface PermissionInfo {
  id: keyof PermissionStatus;
  title: string;
  description: string;
  icon: string;
  androidIcon: string;
}

export const PERMISSION_INFO: PermissionInfo[] = [
  {
    id: 'location',
    title: 'Location',
    description: 'For finding places on a map and building routes',
    icon: 'location.fill',
    androidIcon: 'location-on',
  },
  {
    id: 'camera',
    title: 'Camera',
    description: 'For updating your credentials or adding/editing photos in a dashboard',
    icon: 'camera.fill',
    androidIcon: 'camera',
  },
  {
    id: 'mediaLibrary',
    title: 'Media Storage',
    description: 'For saving and accessing photos in your gallery',
    icon: 'photo.fill',
    androidIcon: 'photo',
  },
  {
    id: 'microphone',
    title: 'Microphone',
    description: 'For recording voice messages',
    icon: 'mic.fill',
    androidIcon: 'mic',
  },
  {
    id: 'biometric',
    title: 'Biometric Authentication',
    description: 'For logging in via Face ID or fingerprint',
    icon: 'faceid',
    androidIcon: 'fingerprint',
  },
  {
    id: 'notifications',
    title: 'Push Notifications',
    description: 'For receiving important updates and alerts',
    icon: 'bell.fill',
    androidIcon: 'notifications',
  },
];

export async function hasRequestedPermissions(): Promise<boolean> {
  try {
    const value = await safeGetItem(PERMISSIONS_REQUESTED_KEY);
    console.log('Permissions requested status from storage:', value);
    return value === 'true';
  } catch (error: any) {
    console.error('Error checking permissions requested status:', {
      message: error?.message || 'Unknown error',
      name: error?.name || 'Error',
    });
    return false;
  }
}

export async function markPermissionsAsRequested(): Promise<void> {
  try {
    await safeSetItem(PERMISSIONS_REQUESTED_KEY, 'true');
    console.log('Permissions marked as requested in storage');
  } catch (error: any) {
    console.error('Error marking permissions as requested:', {
      message: error?.message || 'Unknown error',
      name: error?.name || 'Error',
    });
  }
}

export async function requestLocationPermission(): Promise<boolean> {
  try {
    console.log('Requesting location permission...');
    const { status } = await Location.requestForegroundPermissionsAsync();
    const granted = status === 'granted';
    console.log('Location permission:', granted ? 'granted' : 'denied');
    return granted;
  } catch (error: any) {
    console.error('Error requesting location permission:', {
      message: error?.message || 'Unknown error',
      name: error?.name || 'Error',
    });
    return false;
  }
}

export async function requestCameraPermission(): Promise<boolean> {
  try {
    console.log('Requesting camera permission...');
    const currentStatus = await getCameraPermissionsAsync();
    console.log('Current camera permission status:', currentStatus.status);

    if (currentStatus.status === 'granted') {
      console.log('Camera permission: already granted');
      return true;
    }

    if (!currentStatus.canAskAgain) {
      console.log('Camera permission: cannot ask again (user denied previously)');
      return false;
    }

    const { status } = await requestCameraPermissionsAsync();
    const granted = status === 'granted';
    console.log('Camera permission:', granted ? 'granted' : 'denied');
    return granted;
  } catch (error: any) {
    console.error('Error requesting camera permission:', {
      message: error?.message || 'Permission request failed',
      name: error?.name || 'Error',
      code: error?.code || 'UNKNOWN',
    });
    return false;
  }
}

export async function requestMediaLibraryPermission(): Promise<boolean> {
  try {
    console.log('Requesting media library permission...');
    const { status } = await MediaLibrary.requestPermissionsAsync();
    const granted = status === 'granted';
    console.log('Media library permission:', granted ? 'granted' : 'denied');
    return granted;
  } catch (error: any) {
    console.error('Error requesting media library permission:', {
      message: error?.message || 'Unknown error',
      name: error?.name || 'Error',
    });
    return false;
  }
}

export async function requestMicrophonePermission(): Promise<boolean> {
  try {
    console.log('Requesting microphone permission...');
    if (!Audio?.getPermissionsAsync || !Audio?.requestPermissionsAsync) {
      console.warn('Microphone permission APIs not available (expo-audio may not be linked)');
      return false;
    }
    const currentStatus = await Audio.getPermissionsAsync();
    console.log('Current microphone permission status:', currentStatus.status);

    if (currentStatus.status === 'granted') {
      console.log('Microphone permission: already granted');
      return true;
    }

    if (!currentStatus.canAskAgain) {
      console.log('Microphone permission: cannot ask again (user denied previously)');
      return false;
    }

    const permissionResponse = await Audio.requestPermissionsAsync();
    const granted = permissionResponse.status === 'granted';
    console.log('Microphone permission:', granted ? 'granted' : 'denied');
    return granted;
  } catch (error: any) {
    console.error('Error requesting microphone permission:', {
      message: error?.message || 'Permission request failed',
      name: error?.name || 'Error',
      code: error?.code || 'UNKNOWN',
    });
    return false;
  }
}

export async function requestBiometricPermission(): Promise<boolean> {
  try {
    console.log('Checking biometric availability...');
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    
    if (!hasHardware) {
      console.log('Biometric hardware not available on this device');
      return false;
    }
    
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    
    if (!isEnrolled) {
      console.log('No biometric credentials enrolled on this device');
      return false;
    }
    
    console.log('Biometric authentication available');
    return true;
  } catch (error: any) {
    console.error('Error checking biometric permission:', {
      message: error?.message || 'Unknown error',
      name: error?.name || 'Error',
    });
    return false;
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    console.log('Requesting notification permission...');

    if (isExpoGo()) {
      console.log(
        'Push notifications are not available in Expo Go (use a development build for full support)'
      );
      return false;
    }

    const Device = await import('expo-device');
    if (!Device.isDevice) {
      console.log('Notifications not available on simulator/emulator');
      return false;
    }

    const Notifications = await import('expo-notifications');
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    const granted = finalStatus === 'granted';
    console.log('Notification permission:', granted ? 'granted' : 'denied');

    if (granted && Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
      console.log('Android notification channel configured');
    }

    return granted;
  } catch (error: any) {
    console.error('Error requesting notification permission:', {
      message: error?.message || 'Unknown error',
      name: error?.name || 'Error',
    });
    return false;
  }
}

export async function requestAllPermissions(): Promise<PermissionStatus> {
  console.log('Starting permission request flow...');
  
  const results: PermissionStatus = {
    location: false,
    camera: false,
    mediaLibrary: false,
    microphone: false,
    biometric: false,
    notifications: false,
  };
  
  results.location = await requestLocationPermission();
  results.camera = await requestCameraPermission();
  results.mediaLibrary = await requestMediaLibraryPermission();
  results.microphone = await requestMicrophonePermission();
  results.biometric = await requestBiometricPermission();
  results.notifications = await requestNotificationPermission();
  
  await markPermissionsAsRequested();
  
  const grantedCount = Object.values(results).filter(Boolean).length;
  console.log(`Permission request completed: ${grantedCount}/6 granted`);
  
  return results;
}
