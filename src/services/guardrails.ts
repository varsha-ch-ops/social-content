export const INPUT_LIMITS = {
  interestMin: 3,
  interestMax: 8,
  userNameMax: 60,
  userBioMax: 280,
  icebreakerMax: 240,
  groupTitleMin: 4,
  groupTitleMax: 72,
  groupDescMin: 12,
  groupDescMax: 360,
  threadTitleMin: 4,
  threadTitleMax: 90,
  threadBodyMin: 8,
  threadBodyMax: 1000,
  replyBodyMin: 2,
  replyBodyMax: 500,
  dmBodyMin: 4,
  dmBodyMax: 500,
} as const;

export const REPORT_REASONS = [
  'Spam or unwanted promotion',
  'Harassment or disrespectful tone',
  'Off-topic or misleading group info',
  'Safety or privacy concern',
] as const;

export interface RateLimitCheck {
  allowed: boolean;
  retryAfterSeconds: number;
  reason?: string;
}

const actionTimestamps = new Map<string, number[]>();

/**
 * Simple sliding-window client-side rate limiter to deter rapid spam bursts.
 * Production deployments should mirror this on the API server.
 */
export function checkRateLimit(
  actionKey: string,
  maxActions = 5,
  windowMs = 60_000,
  minCooldownMs = 2_000
): RateLimitCheck {
  const now = Date.now();
  const recent = (actionTimestamps.get(actionKey) || []).filter(
    (ts) => now - ts < windowMs
  );

  const last = recent[recent.length - 1];
  if (last && now - last < minCooldownMs) {
    const waitSec = Math.max(1, Math.ceil((minCooldownMs - (now - last)) / 1000));
    return {
      allowed: false,
      retryAfterSeconds: waitSec,
      reason: `Please wait ${waitSec}s before posting again.`,
    };
  }

  if (recent.length >= maxActions) {
    const oldest = recent[0];
    const waitSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    return {
      allowed: false,
      retryAfterSeconds: waitSec,
      reason: `Rate limit reached (${maxActions} per minute). Try again in ${waitSec}s.`,
    };
  }

  recent.push(now);
  actionTimestamps.set(actionKey, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function validateTextRange(
  value: string,
  label: string,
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
