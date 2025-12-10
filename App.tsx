import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { FriendsProvider } from './src/context/FriendsContext';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { SearchFriendsScreen } from './src/screens/SearchFriendsScreen';
import { PendingRequestsScreen } from './src/screens/PendingRequestsScreen';
import { FriendDetailScreen } from './src/screens/FriendDetailScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { RootStackParamList } from './src/types';
import { COLORS } from './src/utils/constants';
import { initializeAudio, playRespawnSound } from './src/services/sound';
import { registerForPushNotifications, setupNotificationListeners } from './src/services/notifications';

const Stack = createStackNavigator<RootStackParamList>();

function AppNavigator() {
  const { user, isLoading, updateFCMToken } = useAuth();

  useEffect(() => {
    // Initialize audio
    initializeAudio();

    // Setup notifications
    if (user) {
      setupPushNotifications();
    }

    // Setup notification listeners - play sound manually when app is in foreground
    const cleanup = setupNotificationListeners(
      async (notification) => {
        // When app is in foreground, channel sound doesn't auto-play
        // So we play it manually to ensure consistent behavior
        if (notification.request.content.data?.type === 'respawn_trigger') {
          await playRespawnSound();
        }
      }
    );
    return cleanup;
  }, [user]);

  const setupPushNotifications = async () => {
    try {
      const token = await registerForPushNotifications();
      if (token && user) {
        await updateFCMToken(token);
        console.log('✅ FCM token registered successfully');
      } else if (!token) {
        console.warn('⚠️ Failed to get FCM token - notifications may not work');
      }
    } catch (error) {
      console.error('❌ Failed to setup push notifications:', error);
    }
  };

  if (isLoading) {
    return null; // Or a loading screen
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.primary,
          },
          headerTintColor: COLORS.accent,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {!user ? (
          <Stack.Screen
            name="Auth"
            component={AuthScreen}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="SearchFriends"
              component={SearchFriendsScreen}
              options={{ title: 'Search Friends' }}
            />
            <Stack.Screen
              name="PendingRequests"
              component={PendingRequestsScreen}
              options={{ title: 'Friend Requests' }}
            />
            <Stack.Screen
              name="FriendDetail"
              component={FriendDetailScreen}
              options={{ title: 'History' }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ title: 'Settings' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <FriendsProvider>
        <AppNavigator />
        <StatusBar style="light" />
      </FriendsProvider>
    </AuthProvider>
  );
}