import React, { createContext, useState, useContext, useCallback } from 'react';
import api from '../services/api';
import { Friend, FriendRequest, SearchUserResult } from '../types';

interface FriendsContextType {
  friends: Friend[];
  pendingRequests: FriendRequest[];
  isLoading: boolean;
  fetchFriends: () => Promise<void>;
  fetchPendingRequests: () => Promise<void>;
  searchUsers: (username: string) => Promise<SearchUserResult[]>;
  sendFriendRequest: (targetUserId: string) => Promise<void>;
  acceptFriendRequest: (requestId: string) => Promise<void>;
  rejectFriendRequest: (requestId: string) => Promise<void>;
  removeFriend: (friendUserId: string) => Promise<void>;
  muteFriend: (friendUserId: string, muted: boolean) => Promise<void>;
  muteAll: (mutedAll: boolean) => Promise<void>;
  updateCooldown: (friendUserId: string, cooldownMinutes: number) => Promise<void>;
}

const FriendsContext = createContext<FriendsContextType | undefined>(undefined);

export const FriendsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFriends = useCallback(async () => {
    if (isLoading) return; // Prevent concurrent fetches
    
    setIsLoading(true);
    try {
      const response = await api.get<{ friends: Friend[] }>('/friends');
      const fetchedAt = Date.now();
      // Add timestamp to each friend to force React to detect changes
      const friendsWithTimestamp = (response.data.friends || []).map(f => ({
        ...f,
        lastFetchedAt: fetchedAt
      }));
      setFriends(friendsWithTimestamp);
    } catch (error) {
      console.error('Failed to fetch friends:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const fetchPendingRequests = useCallback(async () => {
    try {
      const response = await api.get<{ requests: FriendRequest[] }>('/friends/pending');
      setPendingRequests(response.data.requests || []);
    } catch (error) {
      console.error('Failed to fetch pending requests:', error);
      throw error;
    }
  }, []);

  const searchUsers = async (username: string): Promise<SearchUserResult[]> => {
    // Validate input
    const trimmed = username.trim();
    if (trimmed.length < 2) {
      return []; // Require at least 2 characters (matches backend validation)
    }
    
    const response = await api.post<{ users: SearchUserResult[] }>('/friends/search', {
      username: trimmed,
    });
    return response.data.users || [];
  };

  const sendFriendRequest = async (targetUserId: string) => {
    await api.post('/friends/request', { targetUserId });
  };

  const acceptFriendRequest = async (requestId: string) => {
    await api.post('/friends/accept', { requestId });
    await fetchPendingRequests();
    await fetchFriends();
  };

  const rejectFriendRequest = async (requestId: string) => {
    await api.post('/friends/reject', { requestId });
    await fetchPendingRequests();
  };

  const removeFriend = async (friendUserId: string) => {
    await api.delete(`/friends/${friendUserId}`);
    await fetchFriends();
  };

  const muteFriend = async (friendUserId: string, muted: boolean) => {
    try {
      await api.post('/friends/mute', { friendUserId, muted });
      await fetchFriends();
    } catch (error) {
      console.error('Mute friend error:', error);
      throw error;
    }
  };

  const muteAll = async (mutedAll: boolean) => {
    await api.post('/friends/mute-all', { mutedAll });
  };

  const updateCooldown = async (friendUserId: string, cooldownMinutes: number) => {
    try {
      await api.post('/friends/cooldown', { friendUserId, cooldownMinutes });
      await fetchFriends();
    } catch (error) {
      console.error('Update cooldown error:', error);
      throw error;
    }
  };

  return (
    <FriendsContext.Provider
      value={{
        friends,
        pendingRequests,
        isLoading,
        fetchFriends,
        fetchPendingRequests,
        searchUsers,
        sendFriendRequest,
        acceptFriendRequest,
        rejectFriendRequest,
        removeFriend,
        muteFriend,
        muteAll,
        updateCooldown,
      }}
    >
      {children}
    </FriendsContext.Provider>
  );
};

export const useFriends = () => {
  const context = useContext(FriendsContext);
  if (!context) {
    throw new Error('useFriends must be used within FriendsProvider');
  }
  return context;
};
