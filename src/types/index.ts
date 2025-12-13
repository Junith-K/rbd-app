// User & Authentication Types
export interface User {
  userId: string;
  username: string;
  token: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  userId: string;
  username: string;
  token: string;
}

// Friend Types
export interface Friend {
  userId: string;
  username: string;
  isMuted: boolean; // Have I muted this friend? (red button on my side)
  isMutedBy: boolean; // Has this friend muted me? (disables my trigger button)
  cooldownRemaining: number; // Seconds remaining until can trigger again
  lastFetchedAt?: number; // Timestamp when data was fetched (for cache busting)
  canTrigger: boolean; // Whether user can trigger notification now
  cooldownMinutes: number; // Cooldown duration in minutes set by current user for this friend
}

export interface FriendRequest {
  requestId: string;
  username: string;
  requestedAt: string;
}

export interface SearchUserResult {
  userId: string;
  username: string;
}

// Notification Types
export interface TriggerNotificationRequest {
  targetUserId: string;
}

export interface TriggerNotificationResponse {
  success: boolean;
  nextAvailableAt?: string;
}

export interface CooldownResponse {
  onCooldown: boolean;
  availableAt: string | null;
}

// History Types
export interface HistoryItem {
  senderId: string;
  senderUsername: string;
  triggeredAt: string;
}

export interface HistoryResponse {
  history: HistoryItem[];
  total: number;
}

// Error Types
export interface ApiError {
  error: string;
  availableAt?: string;
}

// Navigation Types
export type RootStackParamList = {
  Auth: undefined;
  Home: undefined;
  SearchFriends: undefined;
  PendingRequests: undefined;
  FriendDetail: { friendId: string; friendUsername: string };
  Settings: undefined;
};
