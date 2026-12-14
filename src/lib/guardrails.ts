export const INPUT_LIMITS = {
  MIN_INTERESTS: 3,
  MAX_INTERESTS: 8,
  BIO_MAX: 240,
  INTENT_MAX: 180,
  ICEBREAKER_MAX: 160,
  GROUP_TITLE_MAX: 80,
  GROUP_DESC_MAX: 320,
  THREAD_TITLE_MAX: 90,
  THREAD_BODY_MAX: 600,
  REPLY_BODY_MAX: 400,
  DM_MAX: 500,
};

const RATE_LIMIT_WINDOW_MS = 30_000;
const RATE_LIMIT_MAX_ACTIONS = 4;

const actionTimestamps: Record<string, number[]> = {};

export function checkRateLimit(bucket: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const prev = actionTimestamps[bucket] || [];
  const recent = prev.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  actionTimestamps[bucket] = recent;

  if (recent.length >= RATE_LIMIT_MAX_ACTIONS) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  actionTimestamps[bucket] = [...recent, now];
  return { allowed: true, retryAfterSeconds: 0 };
}

export function validateInterests(tags: string[]): string | null {
  if (tags.length < INPUT_LIMITS.MIN_INTERESTS) {
    return `Pick at least ${INPUT_LIMITS.MIN_INTERESTS} interests so matching works well.`;
  }
  if (tags.length > INPUT_LIMITS.MAX_INTERESTS) {
    return `Choose up to ${INPUT_LIMITS.MAX_INTERESTS} interests to keep your signal focused.`;
  }
  return null;
}

export function validateTextLength(
  label: string,
  value: string,
  min: number,
  max: number
): string | null {
  const trimmed = value.trim();
  if (trimmed.length < min) {
    return `${label} must be at least ${min} characters.`;
  }
  if (trimmed.length > max) {
    return `${label} cannot exceed ${max} characters.`;
  }
  return null;
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
