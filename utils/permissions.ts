
import * as Location from 'expo-location';
import { Camera } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { Audio } from 'expo-audio';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PERMISSIONS_REQUESTED_KEY = '@permissions_requested';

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
    const value = await AsyncStorage.getItem(PERMISSIONS_REQUESTED_KEY);
    console.log('Permissions requested status from storage:', value);
    return value === 'true';
  } catch (error) {
    console.error('Error checking permissions requested status:', error);
    return false;
  }
}

export async function markPermissionsAsRequested(): Promise<void> {
  try {
    await AsyncStorage.setItem(PERMISSIONS_REQUESTED_KEY, 'true');
    console.log('Permissions marked as requested in storage');
  } catch (error) {
    console.error('Error marking permissions as requested:', error);
    throw error;
  }
}

export async function requestLocationPermission(): Promise<boolean> {
  try {
    console.log('Requesting location permission...');
    const { status } = await Location.requestForegroundPermissionsAsync();
    const granted = status === 'granted';
    console.log('Location permission result:', status);
    return granted;
  } catch (error) {
    console.error('Error requesting location permission:', error);
    return false;
  }
}

export async function requestCameraPermission(): Promise<boolean> {
  try {
    console.log('Requesting camera permission...');
    const { status } = await Camera.requestCameraPermissionsAsync();
    const granted = status === 'granted';
    console.log('Camera permission result:', status);
    return granted;
  } catch (error) {
    console.error('Error requesting camera permission:', error);
    return false;
  }
}

export async function requestMediaLibraryPermission(): Promise<boolean> {
  try {
    console.log('Requesting media library permission...');
    const { status } = await MediaLibrary.requestPermissionsAsync();
    const granted = status === 'granted';
    console.log('Media library permission result:', status);
    return granted;
  } catch (error) {
    console.error('Error requesting media library permission:', error);
    return false;
  }
}

export async function requestMicrophonePermission(): Promise<boolean> {
  try {
    console.log('Requesting microphone permission...');
    const permissionResponse = await Audio.requestPermissionsAsync();
    const granted = permissionResponse.status === 'granted';
    console.log('Microphone permission result:', permissionResponse.status);
    return granted;
  } catch (error) {
    console.error('Error requesting microphone permission:', error);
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
    
    console.log('Biometric authentication is available and enrolled');
    return true;
  } catch (error) {
    console.error('Error checking biometric permission:', error);
    return false;
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    console.log('Requesting notification permission...');
    
    if (!Device.isDevice) {
      console.log('Notifications not available on simulator/emulator');
      return false;
    }
    
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    const granted = finalStatus === 'granted';
    console.log('Notification permission result:', finalStatus);
    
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
  } catch (error) {
    console.error('Error requesting notification permission:', error);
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
  
  try {
    results.location = await requestLocationPermission();
  } catch (error) {
    console.error('Location permission failed:', error);
  }
  
  try {
    results.camera = await requestCameraPermission();
  } catch (error) {
    console.error('Camera permission failed:', error);
  }
  
  try {
    results.mediaLibrary = await requestMediaLibraryPermission();
  } catch (error) {
    console.error('Media library permission failed:', error);
  }
  
  try {
    results.microphone = await requestMicrophonePermission();
  } catch (error) {
    console.error('Microphone permission failed:', error);
  }
  
  try {
    results.biometric = await requestBiometricPermission();
  } catch (error) {
    console.error('Biometric permission failed:', error);
  }
  
  try {
    results.notifications = await requestNotificationPermission();
  } catch (error) {
    console.error('Notification permission failed:', error);
  }
  
  try {
    await markPermissionsAsRequested();
  } catch (error) {
    console.error('Failed to mark permissions as requested:', error);
  }
  
  console.log('Permission request flow completed. Results:', results);
  return results;
}
