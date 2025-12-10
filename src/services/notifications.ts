import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { NOTIFICATION_CHANNEL_ID, NOTIFICATION_CHANNEL_NAME } from '../utils/constants';
import { playRespawnSound } from './sound';

/**
 * Configure notification handler behavior
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false, // Android channel handles sound to prevent double-play
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Register for push notifications and get native device token (FCM for Android, APNs for iOS)
 */
export const registerForPushNotifications = async (): Promise<string | null> => {
  if (!Device.isDevice) {
    console.warn('Push notifications only work on physical devices');
    return null;
  }

  try {
    // Check existing permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // Request permissions if not granted
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Push notification permission not granted');
      return null;
    }

    // Configure Android notification channel
    // Note: Once created, channel settings are cached by Android
    // Changes only apply on fresh install or app data clear
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
        name: NOTIFICATION_CHANNEL_NAME,
        importance: Notifications.AndroidImportance.HIGH, // HIGH instead of MAX - won't wake screen
        vibrationPattern: [0],
        lightColor: '#e94560',
        sound: 'respawn_sound.mp3', // Android plays this when app is killed
        enableLights: true,
        enableVibrate: false,
      });
    }

    // Get native device token (FCM token for Android, APNs token for iOS)
    // This is used for direct FCM/APNs communication from our backend
    const pushToken = await Notifications.getDevicePushTokenAsync();
    return pushToken.data;
  } catch (error) {
    console.error('Failed to register for push notifications:', error);
    return null;
  }
};

/**
 * Setup notification listeners
 */
export const setupNotificationListeners = (
  onNotificationReceived?: (notification: Notifications.Notification) => void,
  onNotificationResponse?: (response: Notifications.NotificationResponse) => void
) => {
  // Listener for when notification is received while app is in foreground
  const receivedSubscription = Notifications.addNotificationReceivedListener(
    (notification) => {
      // Sound is handled by Android notification channel automatically
      // No need to play it manually to avoid double-playing
      onNotificationReceived?.(notification);
    }
  );

  // Listener for when user taps on notification
  const responseSubscription = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      onNotificationResponse?.(response);
    }
  );

  // Return cleanup function
  return () => {
    receivedSubscription.remove();
    responseSubscription.remove();
  };
};
