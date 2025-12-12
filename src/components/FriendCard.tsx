import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { useFriends } from '../context/FriendsContext';
import { Friend, RootStackParamList, CooldownResponse } from '../types';
import { COLORS } from '../utils/constants';
import { formatCountdown, getRemainingSeconds } from '../utils/helpers';
import { CooldownModal } from './CooldownModal';

type NavigationProp = StackNavigationProp<RootStackParamList>;

interface Props {
  friend: Friend;
}

export const FriendCard: React.FC<Props> = ({ friend }) => {
  const navigation = useNavigation<NavigationProp>();
  const { muteFriend, removeFriend, fetchFriends, updateCooldown } = useFriends();
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(friend.cooldownRemaining);
  const [isTriggering, setIsTriggering] = useState(false);
  const [isMuting, setIsMuting] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [showCooldownModal, setShowCooldownModal] = useState(false);

  // Sync cooldown from server data whenever it changes
  useEffect(() => {
    // Always sync with server data when it updates
    setCooldownSeconds(friend.cooldownRemaining);
  }, [friend.cooldownRemaining, friend.userId]); // Include userId to ensure new data

  // Countdown timer - only runs when cooldown is active
  useEffect(() => {
    if (cooldownSeconds <= 0) return;

    const interval = setInterval(() => {
      setCooldownSeconds((prev) => {
        const newValue = prev - 1;
        return newValue > 0 ? newValue : 0;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [cooldownSeconds]);

  const handleTrigger = async () => {
    if (cooldownSeconds > 0 || friend.isMutedBy) return;

    setIsTriggering(true);
    try {
      const response = await api.post('/notifications/trigger', {
        targetUserId: friend.userId,
      });

      if (response.data.nextAvailableAt) {
        const remaining = getRemainingSeconds(response.data.nextAvailableAt);
        setCooldownSeconds(remaining);
        Alert.alert('Success!', `Triggered ${friend.username}! 🔔`);
      }
    } catch (error: any) {
      if (error.error === 'cooldown_active' && error.availableAt) {
        const remaining = getRemainingSeconds(error.availableAt);
        setCooldownSeconds(remaining);
        Alert.alert('Cooldown Active', `Wait ${formatCountdown(remaining)}`);
      } else if (error.error === 'friend_muted_you') {
        Alert.alert('Friend Muted You', `${friend.username} has muted you. You cannot trigger them.`);
      } else if (error.error === 'user_muted_all') {
        Alert.alert('User Has Muted All', `${friend.username} has muted all notifications`);
      } else if (error.error === 'user_muted') {
        Alert.alert('Muted', `Cannot send notification`);
      } else {
        Alert.alert('Error', error.error || 'Failed to trigger notification');
      }
    } finally {
      setIsTriggering(false);
    }
  };

  const handleMuteToggle = async () => {
    const willMute = !friend.isMuted;
    const action = willMute ? 'mute' : 'unmute';
    
    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} ${friend.username}?`,
      willMute 
        ? `You won't be able to trigger notifications for ${friend.username} while muted.`
        : `You'll be able to trigger notifications for ${friend.username} again.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action.charAt(0).toUpperCase() + action.slice(1),
          style: willMute ? 'destructive' : 'default',
          onPress: async () => {
            setIsMuting(true);
            try {
              await muteFriend(friend.userId, willMute);
              await fetchFriends();
            } catch (error: any) {
              Alert.alert('Error', error.error || 'Failed to update mute status');
            } finally {
              setIsMuting(false);
            }
          },
        },
      ]
    );
  };

  const handleRemoveFriend = async () => {
    Alert.alert(
      'Remove Friend',
      `Are you sure you want to remove ${friend.username}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setIsRemoving(true);
            try {
              await removeFriend(friend.userId);
              await fetchFriends();
            } catch (error: any) {
              Alert.alert('Error', error.error || 'Failed to remove friend');
            } finally {
              setIsRemoving(false);
            }
          },
        },
      ]
    );
  };

  const handleCooldownUpdate = async (cooldownMinutes: number) => {
    await updateCooldown(friend.userId, cooldownMinutes);
    await fetchFriends();
  };

  const isDisabled = cooldownSeconds > 0 || friend.isMutedBy || isTriggering;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        navigation.navigate('FriendDetail', {
          friendId: friend.userId,
          friendUsername: friend.username,
        })
      }
    >
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Text style={styles.username}>{friend.username}</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            onPress={() => setShowCooldownModal(true)} 
            style={styles.actionButton}
          >
            <Ionicons name="timer-outline" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={handleMuteToggle} 
            style={[
              styles.actionButton, 
              isMuting && styles.actionButtonDisabled,
              friend.isMuted && styles.muteButtonActive
            ]}
            disabled={isMuting}
          >
            {isMuting ? (
              <ActivityIndicator size="small" color={COLORS.text} />
            ) : (
              <Ionicons 
                name={friend.isMuted ? 'volume-mute' : 'volume-high'} 
                size={20} 
                color={friend.isMuted ? '#fff' : COLORS.text} 
              />
            )}
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={handleRemoveFriend} 
            style={[styles.actionButton, isRemoving && styles.actionButtonDisabled]}
            disabled={isRemoving}
          >
            {isRemoving ? (
              <ActivityIndicator size="small" color={COLORS.text} />
            ) : (
              <Ionicons name="trash-outline" size={20} color={COLORS.text} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.triggerButton,
          isDisabled && styles.triggerButtonDisabled,
        ]}
        onPress={handleTrigger}
        disabled={isDisabled}
      >
        {isTriggering ? (
          <ActivityIndicator color={COLORS.text} />
        ) : cooldownSeconds > 0 ? (
          <Text style={styles.triggerText}>{formatCountdown(cooldownSeconds)}</Text>
        ) : friend.isMutedBy ? (
          <Text style={styles.triggerText}>MUTED</Text>
        ) : (
          <Text style={styles.triggerText}>TRIGGER</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.tapHint}>Tap card for history</Text>

      <CooldownModal
        visible={showCooldownModal}
        currentCooldown={friend.cooldownMinutes}
        friendUsername={friend.username}
        onClose={() => setShowCooldownModal(false)}
        onSave={handleCooldownUpdate}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 8,
    marginVertical: 6,
    backgroundColor: COLORS.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 160,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  username: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 6,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    minWidth: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  muteButtonActive: {
    backgroundColor: COLORS.error,
    borderColor: COLORS.error,
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  triggerButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    minHeight: 64,
  },
  triggerButtonDisabled: {
    backgroundColor: COLORS.disabled,
  },
  triggerText: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
  },
  tapHint: {
    fontSize: 11,
    color: COLORS.disabled,
    textAlign: 'center',
    marginTop: 8,
  },
});
