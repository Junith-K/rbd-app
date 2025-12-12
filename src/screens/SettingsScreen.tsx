import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Switch,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useFriends } from '../context/FriendsContext';
import { COLORS } from '../utils/constants';

export const SettingsScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const { muteAll } = useFriends();
  const [isMutedAll, setIsMutedAll] = useState(false);

  const handleMuteAllToggle = async (value: boolean) => {
    try {
      await muteAll(value);
      setIsMutedAll(value);
      Alert.alert(
        value ? 'All Muted' : 'Unmuted All',
        value
          ? 'You will not receive any notifications'
          : 'Notifications enabled from all friends'
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to update mute settings');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Username:</Text>
          <Text style={styles.value}>{user?.username}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.settingRow}>
          <Text style={styles.label}>Mute All Friends</Text>
          <Switch
            value={isMutedAll}
            onValueChange={handleMuteAllToggle}
            trackColor={{ false: COLORS.disabled, true: COLORS.success }}
            thumbColor={COLORS.text}
          />
        </View>
        <Text style={styles.helperText}>
          When enabled, you won't receive any notifications from friends
        </Text>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Return By Death v1.0.0</Text>
        <Text style={styles.footerSubtext}>Made with Re:Zero vibes 💜</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  section: {
    backgroundColor: COLORS.secondary,
    margin: 16,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  label: {
    fontSize: 16,
    color: COLORS.text,
  },
  value: {
    fontSize: 16,
    color: COLORS.success,
    fontWeight: '600',
  },
  helperText: {
    fontSize: 12,
    color: COLORS.disabled,
    marginTop: 8,
  },
  logoutButton: {
    backgroundColor: COLORS.error,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 32,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.disabled,
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: COLORS.disabled,
  },
});
