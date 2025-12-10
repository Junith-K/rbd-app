import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import api from '../services/api';
import { HistoryItem, RootStackParamList } from '../types';
import { COLORS } from '../utils/constants';
import { formatRelativeTime } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

type FriendDetailScreenRouteProp = RouteProp<RootStackParamList, 'FriendDetail'>;

interface Props {
  route: FriendDetailScreenRouteProp;
}

export const FriendDetailScreen: React.FC<Props> = ({ route }) => {
  const { friendId, friendUsername } = route.params;
  const { user } = useAuth();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, [friendId]);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const response = await api.get<{ history: HistoryItem[]; total: number }>(
        `/history/${friendId}?page=1&limit=50`
      );
      setHistory(response.data.history || []);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderHistoryItem = ({ item }: { item: HistoryItem }) => {
    const isSentByMe = item.senderId === user?.userId;
    const displayText = isSentByMe
      ? `You triggered ${friendUsername}`
      : `${friendUsername} triggered you`;

    return (
      <View style={styles.historyItem}>
        <Text style={[styles.historyText, isSentByMe && styles.sentByMe]}>
          {displayText}
        </Text>
        <Text style={styles.timestamp}>{formatRelativeTime(item.triggeredAt)}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{friendUsername}</Text>
        <Text style={styles.headerSubtitle}>Notification History</Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      ) : history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No notification history yet</Text>
          <Text style={styles.emptySubtext}>
            Trigger notifications to see them here
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item, index) => `${item.senderId}-${item.triggeredAt}-${index}`}
          renderItem={renderHistoryItem}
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
  header: {
    padding: 20,
    backgroundColor: COLORS.secondary,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.disabled,
  },
  list: {
    padding: 16,
  },
  historyItem: {
    backgroundColor: COLORS.secondary,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  historyText: {
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 6,
  },
  sentByMe: {
    color: COLORS.success,
  },
  timestamp: {
    fontSize: 12,
    color: COLORS.disabled,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    color: COLORS.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.disabled,
    textAlign: 'center',
  },
});
