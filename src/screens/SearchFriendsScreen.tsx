import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFriends } from '../context/FriendsContext';
import { SearchUserResult } from '../types';
import { COLORS } from '../utils/constants';

export const SearchFriendsScreen: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [results, setResults] = useState<SearchUserResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [requestedIds, setRequestedIds] = useState<Set<string>>(new Set());
  const { searchUsers, sendFriendRequest } = useFriends();

  const handleSearch = async () => {
    if (searchText.trim().length < 2) {
      Alert.alert('Invalid Search', 'Enter at least 2 characters');
      return;
    }

    setIsSearching(true);
    try {
      const users = await searchUsers(searchText.trim());
      setResults(users);
    } catch (error: any) {
      Alert.alert('Search Failed', error.error || 'Failed to search users');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSendRequest = async (userId: string, username: string) => {
    try {
      await sendFriendRequest(userId);
      setRequestedIds((prev) => new Set(prev).add(userId));
      Alert.alert('Request Sent', `Friend request sent to ${username}`);
    } catch (error: any) {
      if (error.error === 'already friends') {
        Alert.alert('Already Friends', `You are already friends with ${username}`);
      } else if (error.error === 'request already sent') {
        Alert.alert('Request Pending', `Friend request already sent to ${username}`);
      } else {
        Alert.alert('Error', error.error || 'Failed to send friend request');
      }
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Search username..."
          placeholderTextColor={COLORS.disabled}
          value={searchText}
          onChangeText={setSearchText}
          autoCapitalize="none"
          autoCorrect={false}
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleSearch}
          disabled={isSearching}
        >
          {isSearching ? (
            <ActivityIndicator color={COLORS.text} />
          ) : (
            <Text style={styles.searchButtonText}>Search</Text>
          )}
        </TouchableOpacity>
      </View>

      {results.length === 0 && !isSearching ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Search for friends by username</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.userId}
          renderItem={({ item }) => (
            <View style={styles.resultItem}>
              <Text style={styles.resultUsername}>{item.username}</Text>
              <TouchableOpacity
                style={[
                  styles.addButton,
                  requestedIds.has(item.userId) && styles.addButtonDisabled,
                ]}
                onPress={() => handleSendRequest(item.userId, item.username)}
                disabled={requestedIds.has(item.userId)}
              >
                <Text style={styles.addButtonText}>
                  {requestedIds.has(item.userId) ? 'Sent' : 'Add'}
                </Text>
              </TouchableOpacity>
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
  searchBar: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: COLORS.primary,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.secondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  searchButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: 'center',
    minWidth: 80,
    alignItems: 'center',
  },
  searchButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  list: {
    padding: 16,
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resultUsername: {
    fontSize: 18,
    color: COLORS.text,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: COLORS.success,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonDisabled: {
    backgroundColor: COLORS.disabled,
  },
  addButtonText: {
    color: COLORS.text,
    fontWeight: 'bold',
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
    textAlign: 'center',
  },
});
