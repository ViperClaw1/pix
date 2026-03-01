
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useTheme } from '@react-navigation/native';
import { IconSymbol } from './IconSymbol';
import { BlurView } from 'expo-blur';
import {
  PERMISSION_INFO,
  requestAllPermissions,
  PermissionStatus,
} from '../utils/permissions';

interface PermissionsModalProps {
  visible: boolean;
  onComplete: (results: PermissionStatus) => void;
}

export default function PermissionsModal({ visible, onComplete }: PermissionsModalProps) {
  const { colors } = useTheme();
  const [isRequesting, setIsRequesting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRequestPermissions = async () => {
    console.log('User tapped Allow Permissions button');
    setIsRequesting(true);
    setErrorMessage(null);
    
    try {
      const results = await requestAllPermissions();
      console.log('Permissions request completed successfully:', results);
      onComplete(results);
    } catch (error) {
      console.error('Error requesting permissions:', error);
      setErrorMessage('Some permissions could not be requested. You can change them later in Settings.');
      
      setTimeout(() => {
        onComplete({
          location: false,
          camera: false,
          mediaLibrary: false,
          microphone: false,
          biometric: false,
          notifications: false,
        });
      }, 2000);
    } finally {
      setIsRequesting(false);
    }
  };

  const titleText = "Permission Required";
  const subtitleText = "To provide you with the best experience, PIX needs access to the following features:";
  const buttonText = "Allow Permissions";
  const footerNoteText = "You can change these permissions later in your device settings";

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="dark" />
        
        <View style={[styles.container, { backgroundColor: colors.card }]}>
          <View style={styles.header}>
            <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
              <IconSymbol
                ios_icon_name="lock.shield.fill"
                android_material_icon_name="security"
                size={32}
                color={colors.primary}
              />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {titleText}
            </Text>
            <Text style={[styles.subtitle, { color: colors.text + 'CC' }]}>
              {subtitleText}
            </Text>
          </View>

          <ScrollView 
            style={styles.permissionsList}
            showsVerticalScrollIndicator={false}
          >
            {PERMISSION_INFO.map((permission, index) => {
              const titleText = permission.title;
              const descriptionText = permission.description;
              const isLastItem = index === PERMISSION_INFO.length - 1;
              
              return (
                <View
                  key={permission.id}
                  style={[
                    styles.permissionItem,
                    { 
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                    isLastItem && styles.lastPermissionItem,
                  ]}
                >
                  <View style={[styles.permissionIcon, { backgroundColor: colors.primary + '15' }]}>
                    <IconSymbol
                      ios_icon_name={permission.icon}
                      android_material_icon_name={permission.androidIcon}
                      size={24}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.permissionText}>
                    <Text style={[styles.permissionTitle, { color: colors.text }]}>
                      {titleText}
                    </Text>
                    <Text style={[styles.permissionDescription, { color: colors.text + '99' }]}>
                      {descriptionText}
                    </Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.footer}>
            {errorMessage && (
              <View style={[styles.errorBanner, { backgroundColor: '#FF6B6B20' }]}>
                <Text style={[styles.errorText, { color: '#FF6B6B' }]}>
                  {errorMessage}
                </Text>
              </View>
            )}
            
            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={handleRequestPermissions}
              disabled={isRequesting}
              activeOpacity={0.8}
            >
              {isRequesting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>{buttonText}</Text>
              )}
            </TouchableOpacity>
            
            <Text style={[styles.footerNote, { color: colors.text + '80' }]}>
              {footerNoteText}
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  container: {
    width: '90%',
    maxWidth: 500,
    maxHeight: '85%',
    borderRadius: 24,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  permissionsList: {
    paddingHorizontal: 16,
    maxHeight: 400,
  },
  permissionItem: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  lastPermissionItem: {
    marginBottom: 0,
  },
  permissionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  permissionText: {
    flex: 1,
    justifyContent: 'center',
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  permissionDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    padding: 24,
    paddingTop: 16,
  },
  errorBanner: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },
  button: {
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  footerNote: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
});
