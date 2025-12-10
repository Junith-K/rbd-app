import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useFriends } from '../context/FriendsContext';
import { COLORS } from '../utils/constants';
import { formatRelativeTime } from '../utils/helpers';

export const PendingRequestsScreen: React.FC = () => {
  const { pendingRequests, fetchPendingRequests, acceptFriendRequest, rejectFriendRequest } =
    useFriends();

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const handleAccept = async (requestId: string, username: string) => {
    try {
      await acceptFriendRequest(requestId);
      Alert.alert('Friend Added', `You are now friends with ${username}!`);
    } catch (error: any) {
      Alert.alert('Error', error.error || 'Failed to accept friend request');
    }
  };

  const handleReject = async (requestId: string, username: string) => {
    try {
      await rejectFriendRequest(requestId);
      Alert.alert('Request Rejected', `Rejected friend request from ${username}`);
    } catch (error: any) {
      Alert.alert('Error', error.error || 'Failed to reject friend request');
    }
  };

  return (
    <View style={styles.container}>
      {pendingRequests.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No pending requests</Text>
        </View>
      ) : (
        <FlatList
          data={pendingRequests}
          keyExtractor={(item) => item.requestId}
          renderItem={({ item }) => (
            <View style={styles.requestItem}>
              <View style={styles.requestInfo}>
                <Text style={styles.username}>{item.username}</Text>
                <Text style={styles.timestamp}>
                  {formatRelativeTime(item.requestedAt)}
                </Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.button, styles.acceptButton]}
                  onPress={() => handleAccept(item.requestId, item.username)}
                >
                  <Text style={styles.buttonText}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.rejectButton]}
                  onPress={() => handleReject(item.requestId, item.username)}
                >
                  <Text style={styles.buttonText}>Reject</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  list: {
    padding: 16,
  },
  requestItem: {
    backgroundColor: COLORS.secondary,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  requestInfo: {
    marginBottom: 12,
  },
  username: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 14,
    color: COLORS.disabled,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: COLORS.success,
  },
  rejectButton: {
    backgroundColor: COLORS.error,
  },
  buttonText: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.disabled,
  },
});
