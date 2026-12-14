import { Group, MatchScoreResult, User } from '../types';

function normalizeCity(value: string): string {
  return value.split('·')[0].trim().toLowerCase();
}

export function computeUserMatchScore(
  currentUser: User,
  candidate: User
): MatchScoreResult {
  const userTagSet = new Set(
    currentUser.interestTags.map((t) => t.toLowerCase())
  );
  const sharedTags = candidate.interestTags.filter((tag) =>
    userTagSet.has(tag.toLowerCase())
  );

  const unionSize = new Set([
    ...currentUser.interestTags.map((t) => t.toLowerCase()),
    ...candidate.interestTags.map((t) => t.toLowerCase()),
  ]).size;

  const tagRatio = unionSize > 0 ? sharedTags.length / unionSize : 0;
  const tagPoints = Math.round(tagRatio * 65);

  const sameCity =
    normalizeCity(currentUser.cityTimezone) ===
    normalizeCity(candidate.cityTimezone);
  const locationPoints = sameCity ? 20 : 5;

  const lookingForMatch = currentUser.lookingFor === candidate.lookingFor;
  const intentPoints = lookingForMatch ? 15 : 5;

  const score = Math.min(99, Math.max(12, tagPoints + locationPoints + intentPoints));

  const reasons: string[] = [];
  if (sharedTags.length > 0) {
    reasons.push(
      `${sharedTags.length} shared ${sharedTags.length === 1 ? 'interest' : 'interests'}`
    );
  }
  if (sameCity) {
    reasons.push('Same city');
  }
  if (lookingForMatch) {
    reasons.push(candidate.lookingFor);
  }

  return {
    score,
    sharedTags,
    sameCity,
    reasons,
  };
}

export function computeGroupMatchScore(
  currentUser: User,
  group: Group
): MatchScoreResult {
  const userTagSet = new Set(
    currentUser.interestTags.map((t) => t.toLowerCase())
  );
  const sharedTags = group.tags.filter((tag) =>
    userTagSet.has(tag.toLowerCase())
  );

  const tagRatio =
    currentUser.interestTags.length > 0
      ? Math.min(1, sharedTags.length / Math.min(3, currentUser.interestTags.length))
      : 0;
  const tagPoints = Math.round(tagRatio * 65);

  const userCity = normalizeCity(currentUser.cityTimezone);
  const groupCity = normalizeCity(group.city);
  const sameCity =
    group.locationMode === 'online' ||
    groupCity === 'remote' ||
    userCity.includes(groupCity) ||
    groupCity.includes(userCity);

  const locationPoints =
    group.locationMode === 'hybrid'
      ? 20
      : sameCity
        ? 20
        : 5;

  const vibeAlignment =
    (currentUser.lookingFor === 'Co-builders' && group.vibe === 'Project') ||
    (currentUser.lookingFor === 'Accountability' &&
      group.vibe === 'Accountability') ||
    (currentUser.lookingFor === 'Study group' &&
      group.vibe === 'Accountability') ||
    (currentUser.lookingFor === 'Local meetups' && group.vibe === 'Casual');

  const intentPoints = vibeAlignment ? 15 : 5;
  const score = Math.min(99, Math.max(15, tagPoints + locationPoints + intentPoints));

  const reasons: string[] = [];
  if (sharedTags.length > 0) {
    reasons.push(
      `${sharedTags.length} shared ${sharedTags.length === 1 ? 'tag' : 'tags'}`
    );
  }
  if (group.locationMode === 'online') {
    reasons.push('Remote friendly');
  } else if (sameCity) {
    reasons.push(group.city);
  }

  return {
    score,
    sharedTags,
    sameCity,
    reasons,
  };
}
