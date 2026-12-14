import { Group, LookingForOption, MatchBreakdown, User } from '../types';

function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase();
}

export function scoreUserMatch(currentUser: User, candidate: User): MatchBreakdown {
  const myTags = new Map(
    currentUser.interestTags.map((t) => [normalizeTag(t), t])
  );
  const sharedTags: string[] = [];

  for (const tag of candidate.interestTags) {
    if (myTags.has(normalizeTag(tag))) {
      sharedTags.push(tag);
    }
  }

  const sharedLookingFor: LookingForOption[] = candidate.lookingFor.filter((lf) =>
    currentUser.lookingFor.includes(lf)
  );

  const unionSize = new Set([
    ...currentUser.interestTags.map(normalizeTag),
    ...candidate.interestTags.map(normalizeTag),
  ]).size;

  const tagRatio = unionSize > 0 ? sharedTags.length / Math.min(currentUser.interestTags.length || 1, 4) : 0;
  const tagPoints = Math.min(65, Math.round(tagRatio * 65));

  const intentPoints =
    sharedLookingFor.length > 0
      ? Math.min(20, sharedLookingFor.length * 12)
      : 4;

  const sameCity =
    currentUser.city.trim().toLowerCase() === candidate.city.trim().toLowerCase();
  const sameTimezone =
    currentUser.timezone.trim().toLowerCase() ===
    candidate.timezone.trim().toLowerCase();
  const locationPoints = sameCity ? 15 : sameTimezone ? 8 : 3;

  const score = Math.min(99, Math.max(18, tagPoints + intentPoints + locationPoints));

  return {
    score,
    sharedTags,
    sharedLookingFor,
    locationCompatible: sameCity || sameTimezone,
  };
}

export function scoreGroupMatch(currentUser: User, group: Group): MatchBreakdown {
  const myTags = new Set(currentUser.interestTags.map(normalizeTag));
  const sharedTags = group.tags.filter((t) => myTags.has(normalizeTag(t)));

  const tagPoints = Math.min(
    65,
    Math.round((sharedTags.length / Math.max(1, Math.min(group.tags.length, 3))) * 65)
  );

  const sharedLookingFor: LookingForOption[] = currentUser.lookingFor.includes(
    group.category
  )
    ? [group.category]
    : [];
  const categoryPoints = sharedLookingFor.length > 0 ? 20 : 6;

  const sameCity =
    currentUser.city.trim().toLowerCase() === group.city.trim().toLowerCase();
  const locationCompatible =
    group.locationMode === 'online' ||
    group.locationMode === 'hybrid' ||
    sameCity;
  const locationPoints =
    group.locationMode === 'online'
      ? 12
      : sameCity
        ? 15
        : group.locationMode === 'hybrid'
          ? 10
          : 2;

  const score = Math.min(99, Math.max(20, tagPoints + categoryPoints + locationPoints));

  return {
    score,
    sharedTags,
    sharedLookingFor,
    locationCompatible,
  };
}

export function buildIcebreakerSuggestions(
  currentUser: User,
  peer: User,
  sharedTags: string[]
): string[] {
  const firstName = peer.name.split(' ')[0];
  const suggestions: string[] = [];

  if (peer.icebreakerPrompt) {
    suggestions.push(peer.icebreakerPrompt);
  }

  if (sharedTags.length > 0) {
    suggestions.push(
      `Hey ${firstName}! I noticed we both share an interest in ${sharedTags[0]}. How did you get into it?`
    );
  }

  if (peer.lookingFor.length > 0) {
    suggestions.push(
      `Hi ${firstName} — saw you're open to ${peer.lookingFor[0].toLowerCase()}. Would love to trade notes sometime!`
    );
  }

  return Array.from(new Set(suggestions)).slice(0, 3);
}
