import { useState } from 'react';
import { LOOKING_FOR_OPTIONS } from '../data/seedData';
import { INPUT_LIMITS, validateTextRange } from '../services/guardrails';
import { scoreUserMatch } from '../services/matching';
import { Group, LookingForOption, User } from '../types';
import { ResilientImage } from './ResilientImage';

interface ProfileConnectionViewProps {
  currentUser: User;
  selectedPeer: User | null;
  groups: Group[];
  blockedUsers: User[];
  onBackToFeed: () => void;
  onSelectOwnProfile: () => void;
  onUpdateUser: (updates: Partial<User>) => void;
  onOpenGroupRoom: (groupId: string) => void;
  onOpenDmDrawer: (peer: User) => void;
  onOpenOnboarding: () => void;
  onBlockUser: (userId: string) => void;
  onUnblockUser: (userId: string) => void;
  onReportUser: (user: User) => void;
}

export function ProfileConnectionView({
  currentUser,
  selectedPeer,
  groups,
  blockedUsers,
  onBackToFeed,
  onSelectOwnProfile,
  onUpdateUser,
  onOpenGroupRoom,
  onOpenDmDrawer,
  onOpenOnboarding,
  onBlockUser,
  onUnblockUser,
  onReportUser,
}: ProfileConnectionViewProps) {
  const [newInterest, setNewInterest] = useState('');
  const [interestError, setInterestError] = useState<string | null>(null);
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState(currentUser.bio);
  const [intentDraft, setIntentDraft] = useState(currentUser.connectionIntent);
  const [icebreakerDraft, setIcebreakerDraft] = useState(
    currentUser.icebreakerPrompt
  );
  const [formError, setFormError] = useState<string | null>(null);

  if (selectedPeer) {
    const match = scoreUserMatch(currentUser, selectedPeer);
    const mutualCircles = groups.filter(
      (g) =>
        g.memberIds.includes(selectedPeer.id) &&
        g.memberIds.includes(currentUser.id)
    );
    const peerCircles = groups.filter((g) =>
      g.memberIds.includes(selectedPeer.id)
    );

    return (
      <section
        className="min-w-0 flex flex-col gap-gutter-md"
        aria-label="Peer connection profile"
      >
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToFeed}
            className="inline-flex items-center gap-1.5 text-label-md text-light-primary hover:underline cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_back
            </span>
            <span>Back to Discovery Feed</span>
          </button>

          <button
            type="button"
            onClick={onSelectOwnProfile}
            className="text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            View Your Profile
          </button>
        </div>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden border border-light-outline-variant shrink-0">
                <ResilientImage
                  src={selectedPeer.avatar}
                  alt={selectedPeer.name}
                  fallbackLabel={selectedPeer.name}
                  variant="avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-headline text-headline-lg text-light-on-surface">
                    {selectedPeer.name}
                  </h1>
                  <span className="font-mono text-mono-md text-light-on-surface-variant">
                    {selectedPeer.handle}
                  </span>
                </div>
                <p className="text-body-md text-light-on-surface-variant">
                  {selectedPeer.role} · {selectedPeer.city} ·{' '}
                  {selectedPeer.timezone}
                </p>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {match.sharedTags.length} shared interests · {match.score}%
                  compatibility
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenDmDrawer(selectedPeer)}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
              >
                Say Hi / Connect
              </button>
            </div>
          </div>

          <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
            <span className="font-mono text-mono-md text-light-primary">
              Looking for: {selectedPeer.lookingFor.join(' · ')}
            </span>
            <p className="text-body-md text-light-on-surface text-pretty">
              {selectedPeer.connectionIntent}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              About
            </h2>
            <p className="text-body-md text-light-on-surface-variant text-pretty">
              {selectedPeer.bio}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Interests &amp; Overlap
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {selectedPeer.interestTags.map((tag) => {
                const isShared = match.sharedTags.includes(tag);
                return (
                  <span
                    key={tag}
                    className={`px-3 py-1 rounded-full text-label-md ${
                      isShared
                        ? 'bg-light-secondary-container text-light-on-secondary-container border border-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    {tag}
                    {isShared ? ' · Shared' : ''}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Circles ({mutualCircles.length} mutual)
            </h2>
            <div className="flex flex-wrap gap-2">
              {peerCircles.map((circle) => (
                <button
                  key={circle.id}
                  type="button"
                  onClick={() => onOpenGroupRoom(circle.id)}
                  className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-label-md text-light-on-surface hover:border-light-primary transition-colors cursor-pointer"
                >
                  {circle.title}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-3 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => onReportUser(selectedPeer)}
              className="text-label-md text-light-on-surface-variant hover:text-light-error cursor-pointer"
            >
              Report user
            </button>
            <button
              type="button"
              onClick={() => onBlockUser(selectedPeer.id)}
              className="text-label-md text-light-error hover:underline cursor-pointer"
            >
              Block {selectedPeer.name.split(' ')[0]}
            </button>
          </div>
        </article>
      </section>
    );
  }

  // Own profile view
  const joinedGroups = groups.filter((g) =>
    g.memberIds.includes(currentUser.id)
  );

  const handleAddInterest = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newInterest.trim();
    if (!trimmed) return;
    if (currentUser.interestTags.length >= INPUT_LIMITS.interestMax) {
      setInterestError(
        `Maximum ${INPUT_LIMITS.interestMax} interest tags allowed.`
      );
      return;
    }
    if (
      !currentUser.interestTags.some(
        (t) => t.toLowerCase() === trimmed.toLowerCase()
      )
    ) {
      onUpdateUser({ interestTags: [...currentUser.interestTags, trimmed] });
    }
    setNewInterest('');
    setInterestError(null);
  };

  const handleRemoveInterest = (topic: string) => {
    if (currentUser.interestTags.length <= INPUT_LIMITS.interestMin) {
      setInterestError(
        `Keep at least ${INPUT_LIMITS.interestMin} interests for accurate matching.`
      );
      return;
    }
    onUpdateUser({
      interestTags: currentUser.interestTags.filter((item) => item !== topic),
    });
    setInterestError(null);
  };

  const toggleLookingFor = (opt: LookingForOption) => {
    const exists = currentUser.lookingFor.includes(opt);
    if (exists && currentUser.lookingFor.length <= 1) return;
    const next = exists
      ? currentUser.lookingFor.filter((item) => item !== opt)
      : [...currentUser.lookingFor, opt];
    onUpdateUser({ lookingFor: next });
  };

  return (
    <section
      className="min-w-0 flex flex-col gap-gutter-md"
      aria-label="Your profile and connection card"
    >
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToFeed}
          className="inline-flex items-center gap-1.5 text-label-md text-light-primary hover:underline cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            arrow_back
          </span>
          <span>Back to Discovery Feed</span>
        </button>

        <button
          type="button"
          onClick={onOpenOnboarding}
          className="text-label-md text-light-primary hover:underline cursor-pointer"
        >
          Run Guided Setup
        </button>
      </div>

      <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full overflow-hidden border border-light-outline-variant shrink-0">
              <ResilientImage
                src={currentUser.avatar}
                alt={currentUser.name}
                fallbackLabel={currentUser.name}
                variant="avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  {currentUser.name}
                </h1>
                <span className="font-mono text-mono-md text-light-on-surface-variant">
                  {currentUser.handle}
                </span>
              </div>
              <p className="text-body-md text-light-on-surface-variant">
                {currentUser.role} · {currentUser.city} · {currentUser.timezone}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setBioDraft(currentUser.bio);
              setIntentDraft(currentUser.connectionIntent);
              setIcebreakerDraft(currentUser.icebreakerPrompt);
              setFormError(null);
              setEditingBio((prev) => !prev);
            }}
            className="px-3.5 py-1.5 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            {editingBio ? 'Cancel Edit' : 'Edit Profile'}
          </button>
        </div>

        {editingBio ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const bioErr = validateTextRange(
                bioDraft,
                'Bio',
                10,
                INPUT_LIMITS.userBioMax
              );
              const intentErr = validateTextRange(
                intentDraft,
                'Connection intent',
                8,
                INPUT_LIMITS.icebreakerMax
              );
              if (bioErr || intentErr) {
                setFormError(bioErr || intentErr);
                return;
              }
              onUpdateUser({
                bio: bioDraft.trim(),
                connectionIntent: intentDraft.trim(),
                icebreakerPrompt:
                  icebreakerDraft.trim() || currentUser.icebreakerPrompt,
              });
              setFormError(null);
              setEditingBio(false);
            }}
            className="flex flex-col gap-3 p-4 rounded bg-light-surface-container-low border border-light-outline-variant"
          >
            <div className="flex flex-col gap-1">
              <label className="text-label-md text-light-on-surface">
                Connection Intent
              </label>
              <textarea
                rows={2}
                maxLength={INPUT_LIMITS.icebreakerMax}
                value={intentDraft}
                onChange={(e) => setIntentDraft(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-label-md text-light-on-surface">
                Short Bio
              </label>
              <textarea
                rows={3}
                maxLength={INPUT_LIMITS.userBioMax}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-label-md text-light-on-surface">
                Icebreaker Prompt
              </label>
              <input
                type="text"
                maxLength={INPUT_LIMITS.icebreakerMax}
                value={icebreakerDraft}
                onChange={(e) => setIcebreakerDraft(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>
            {formError && (
              <p className="text-body-sm text-light-error" role="alert">
                {formError}
              </p>
            )}
            <button
              type="submit"
              className="self-end px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              Save Changes
            </button>
          </form>
        ) : (
          <>
            <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
              <span className="font-mono text-mono-md text-light-primary">
                Your Connection Intent
              </span>
              <p className="text-body-md text-light-on-surface text-pretty">
                {currentUser.connectionIntent}
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                About You
              </h2>
              <p className="text-body-md text-light-on-surface-variant text-pretty">
                {currentUser.bio}
              </p>
            </div>
          </>
        )}

        {/* Looking For Selector */}
        <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Looking For
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {LOOKING_FOR_OPTIONS.map((opt) => {
              const active = currentUser.lookingFor.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleLookingFor(opt)}
                  className={`px-3 py-1 rounded-full border text-label-md transition-colors cursor-pointer ${
                    active
                      ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Manage Interests (3-8) */}
        <div className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Your Interests
            </h2>
            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
              {currentUser.interestTags.length}/{INPUT_LIMITS.interestMax} (min{' '}
              {INPUT_LIMITS.interestMin})
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {currentUser.interestTags.map((topic) => (
              <span
                key={topic}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-md"
              >
                <span>{topic}</span>
                <button
                  type="button"
                  aria-label={`Remove ${topic}`}
                  onClick={() => handleRemoveInterest(topic)}
                  className="hover:text-light-error cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-[14px]"
                    aria-hidden="true"
                  >
                    close
                  </span>
                </button>
              </span>
            ))}
          </div>

          {interestError && (
            <p className="text-body-sm text-light-error" role="alert">
              {interestError}
            </p>
          )}

          <form onSubmit={handleAddInterest} className="flex gap-2 max-w-sm">
            <input
              type="text"
              maxLength={28}
              value={newInterest}
              onChange={(e) => {
                setNewInterest(e.target.value);
                setInterestError(null);
              }}
              placeholder="Add an interest (e.g., Pottery)"
              className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-body-md focus:border-light-primary focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-secondary-container cursor-pointer"
            >
              Add
            </button>
          </form>
        </div>

        {/* Joined Circles */}
        <div className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Your Active Circles ({joinedGroups.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {joinedGroups.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => onOpenGroupRoom(group.id)}
                className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-left transition-colors cursor-pointer"
              >
                <p className="font-headline text-headline-sm text-light-on-surface">
                  {group.title}
                </p>
                <p className="font-mono text-mono-md text-light-on-surface-variant mt-0.5">
                  {group.memberIds.length} members · {group.city}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Safety / Blocked Users */}
        {blockedUsers.length > 0 && (
          <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Blocked Users ({blockedUsers.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {blockedUsers.map((bu) => (
                <div
                  key={bu.id}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm"
                >
                  <span>
                    {bu.name} ({bu.handle})
                  </span>
                  <button
                    type="button"
                    onClick={() => onUnblockUser(bu.id)}
                    className="text-label-md text-light-primary hover:underline cursor-pointer"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
