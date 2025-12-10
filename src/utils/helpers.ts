/**
 * Format a timestamp to a human-readable relative time
 * e.g., "2 hours ago", "5 minutes ago", "Never"
 */
export const formatRelativeTime = (timestamp: string | null): string => {
  if (!timestamp) return 'Never';

  const now = new Date().getTime();
  const then = new Date(timestamp).getTime();
  const diff = now - then;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
};

/**
 * Calculate remaining time in seconds for a cooldown
 */
export const getRemainingSeconds = (expiresAt: string): number => {
  const now = new Date().getTime();
  const expiry = new Date(expiresAt).getTime();
  const diff = expiry - now;
  return Math.max(0, Math.floor(diff / 1000));
};

/**
 * Format seconds into MM:SS format
 */
export const formatCountdown = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Validate username format
 */
export const validateUsername = (username: string): string | null => {
  if (username.length < 3) return 'Username must be at least 3 characters';
  if (username.length > 16) return 'Username must be at most 16 characters';
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return 'Username can only contain letters, numbers, and underscores';
  }
  return null;
};

/**
 * Validate password format
 */
export const validatePassword = (password: string): string | null => {
  if (password.length < 6) return 'Password must be at least 6 characters';
  return null;
};
