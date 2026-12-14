import { LOOKING_FOR_OPTIONS } from '../data/seedData';
import {
  FeedTab,
  Group,
  LocationMode,
  LookingForOption,
  MatchBreakdown,
  User,
} from '../types';
import { ResilientImage } from './ResilientImage';

export type ScoredFeedEntry =
  | {
      kind: 'group';
      group: Group;
      match: MatchBreakdown;
    }
  | {
      kind: 'peer';
      user: User;
      match: MatchBreakdown;
    };

interface DiscoveryFeedProps {
  currentUserId: string;
  isLoading: boolean;
  errorMessage: string | null;
  onRetryLoad: () => void;
  activeTab: FeedTab;
  onTabChange: (tab: FeedTab) => void;
  modeFilter: LocationMode | null;
  onModeChange: (val: LocationMode | null) => void;
  lookingForFilter: LookingForOption | null;
  onLookingForChange: (val: LookingForOption | null) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedTopic: string | null;
  onResetAllFilters: () => void;
  onBroadenToOnline: () => void;
  entries: ScoredFeedEntry[];
  onToggleJoin: (groupId: string) => void;
  onOpenGroupRoom: (groupId: string) => void;
  onOpenPeerProfile: (userId: string) => void;
  onOpenDmDrawer: (peer: User) => void;
  onOpenOnboarding: () => void;
}

const MODE_LABELS: Record<LocationMode, { label: string; icon: string }> = {
  local: { label: 'Local', icon: 'location_on' },
  online: { label: 'Online', icon: 'videocam' },
  hybrid: { label: 'Hybrid', icon: 'hub' },
};

export function DiscoveryFeed({
  currentUserId,
  isLoading,
  errorMessage,
  onRetryLoad,
  activeTab,
  onTabChange,
  modeFilter,
  onModeChange,
  lookingForFilter,
  onLookingForChange,
  searchQuery,
  onSearchChange,
  selectedTopic,
  onResetAllFilters,
  onBroadenToOnline,
  entries,
  onToggleJoin,
  onOpenGroupRoom,
  onOpenPeerProfile,
  onOpenDmDrawer,
  onOpenOnboarding,
}: DiscoveryFeedProps) {
  const tabs: { id: FeedTab; label: string }[] = [
    { id: 'recommended', label: 'Recommended for You' },
    { id: 'groups', label: 'Active Groups' },
    { id: 'peers', label: 'Peer Matches' },
    { id: 'meetups', label: 'Upcoming Meetups' },
  ];

  const matchLabel =
    entries.length === 1
      ? 'Showing 1 match'
      : `Showing ${entries.length} matches`;

  return (
    <section
      className="min-w-0 flex flex-col gap-gutter-md"
      aria-label="Discovery and matching feed"
    >
      {/* Editorial Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Find your circle, at your own pace
          </h1>
          <p className="text-body-md text-light-on-surface-variant max-w-prose text-pretty">
            Small, high-trust groups and local peers ranked by shared curiosity
            and intent—no feeds to doomscroll.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenOnboarding}
          className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-primary cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
            tune
          </span>
          <span>Customize Interests</span>
        </button>
      </div>

      {/* Mobile Search Input */}
      <div className="md:hidden flex items-center bg-light-surface-container-low border border-light-outline-variant rounded-full px-3.5 py-2 gap-2 focus-within:border-light-primary">
        <span
          className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
          aria-hidden="true"
        >
          search
        </span>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search circles, peers, or tags..."
          aria-label="Search circles, peers, or tags"
          className="w-full bg-transparent border-0 p-0 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
        />
      </div>

      {/* Error State Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="p-4 rounded-md border border-light-error/40 bg-light-error-container text-light-on-error-container flex flex-wrap items-center justify-between gap-3"
        >
          <span className="text-body-md">{errorMessage}</span>
          <button
            type="button"
            onClick={onRetryLoad}
            className="px-3 py-1.5 rounded bg-light-error text-light-on-error text-label-md cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Segmented Tabs + Filter Chips */}
      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Discovery views"
            className="inline-flex flex-wrap items-center p-1 rounded-md bg-light-surface-container border border-light-outline-variant gap-1"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => onTabChange(tab.id)}
                  className={`px-3.5 py-2 rounded-sm font-body text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                      : 'text-light-on-surface-variant hover:text-light-on-surface border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span
            id="results-count"
            className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
          >
            {isLoading ? 'Matching circles...' : matchLabel}
          </span>
        </div>

        {/* Filter Chips Bar: Location Mode & Looking For */}
        <div
          className="flex flex-wrap items-center gap-2 pb-1"
          aria-label="Feed filters"
        >
          <span className="text-label-sm text-light-on-surface-variant mr-1">
            Mode:
          </span>
          {(['local', 'online', 'hybrid'] as LocationMode[]).map((mode) => {
            const active = modeFilter === mode;
            const meta = MODE_LABELS[mode];
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => onModeChange(active ? null : mode)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-label-md transition-colors duration-state-change cursor-pointer ${
                  active
                    ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-outline'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[15px]"
                  aria-hidden="true"
                >
                  {meta.icon}
                </span>
                <span>{meta.label}</span>
              </button>
            );
          })}

          <span
            className="h-4 w-px bg-light-outline-variant mx-1"
            aria-hidden="true"
          />

          <span className="text-label-sm text-light-on-surface-variant mr-1">
            Intent:
          </span>
          {LOOKING_FOR_OPTIONS.map((option) => {
            const active = lookingForFilter === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => onLookingForChange(active ? null : option)}
                className={`px-3 py-1 rounded-full border text-label-md transition-colors duration-state-change cursor-pointer ${
                  active
                    ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-outline'
                }`}
              >
                {option}
              </button>
            );
          })}

          {selectedTopic && (
            <>
              <span
                className="h-4 w-px bg-light-outline-variant mx-1"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={onResetAllFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-primary text-label-md cursor-pointer"
              >
                <span>Topic: {selectedTopic}</span>
                <span
                  className="material-symbols-outlined text-[14px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Loading Skeletons */}
      {isLoading ? (
        <div className="flex flex-col gap-gutter-md" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3 animate-pulse"
            >
              <div className="h-4 w-36 bg-light-surface-container rounded" />
              <div className="h-6 w-2/3 bg-light-surface-container rounded" />
              <div className="h-4 w-full bg-light-surface-container-low rounded" />
              <div className="h-4 w-4/5 bg-light-surface-container-low rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div id="feed-cards-list" className="flex flex-col gap-gutter-md">
          {entries.map((entry) => {
            if (entry.kind === 'group') {
              const { group, match } = entry;
              const isJoined = group.memberIds.includes(currentUserId);
              const isOnline = group.locationMode === 'online';
              const modeLabel =
                group.locationMode.charAt(0).toUpperCase() +
                group.locationMode.slice(1);

              return (
                <article
                  key={`group-${group.id}`}
                  className="feed-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden hover:border-light-outline transition-colors duration-state-change"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px]">
                    <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
                      <div className="flex flex-col gap-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`font-mono text-mono-md px-2 py-0.5 rounded ${
                              isOnline
                                ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                                : 'bg-light-secondary-container text-light-on-secondary-container'
                            }`}
                          >
                            {modeLabel} · {group.category}
                          </span>
                          <span className="font-mono text-mono-md text-light-primary tabular-nums">
                            {match.sharedTags.length} shared{' '}
                            {match.sharedTags.length === 1 ? 'tag' : 'tags'} ·{' '}
                            {match.score}% match
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenGroupRoom(group.id)}
                          className="group text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded-sm cursor-pointer"
                        >
                          <h2 className="font-headline text-headline-md text-light-on-surface group-hover:text-light-primary transition-colors duration-state-change">
                            {group.title}
                          </h2>
                        </button>

                        <p className="text-body-md text-light-on-surface-variant text-pretty">
                          {group.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {group.tags.map((tag) => {
                            const isShared = match.sharedTags.includes(tag);
                            return (
                              <span
                                key={tag}
                                className={`px-2.5 py-0.5 rounded-full text-label-md ${
                                  isShared
                                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                                    : 'bg-light-surface-container-low text-light-on-surface-variant'
                                }`}
                              >
                                {tag}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
                        <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                          {group.memberIds.length} members · {group.city} ·{' '}
                          {group.scheduleLabel.split('·')[1]?.trim() ||
                            group.scheduleLabel}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenGroupRoom(group.id)}
                            className="px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap cursor-pointer"
                          >
                            Open Room
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleJoin(group.id)}
                            className={`px-3.5 py-1.5 rounded text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                              isJoined
                                ? 'bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant'
                                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                            }`}
                          >
                            {isJoined ? 'Joined ✓' : 'Join Group'}
                          </button>
                        </div>
                      </footer>
                    </div>

                    <div className="hidden sm:block bg-light-surface-container-low border-l border-light-outline-variant">
                      <ResilientImage
                        src={group.imageUrl}
                        alt={group.imageAlt || group.title}
                        fallbackLabel={group.title}
                        variant="cover"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </article>
              );
            }

            const { user: peer, match } = entry;
            return (
              <article
                key={`peer-${peer.id}`}
                className="feed-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4 hover:border-light-outline transition-colors duration-state-change"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => onOpenPeerProfile(peer.id)}
                      className="w-12 h-12 rounded-full overflow-hidden border border-light-outline-variant shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
                    >
                      <ResilientImage
                        src={peer.avatar}
                        alt={peer.name}
                        fallbackLabel={peer.name}
                        variant="avatar"
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <div className="flex flex-col gap-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenPeerProfile(peer.id)}
                          className="hover:text-light-primary transition-colors duration-state-change text-left cursor-pointer"
                        >
                          <h2 className="font-headline text-headline-sm text-light-on-surface hover:text-light-primary">
                            {peer.name}
                          </h2>
                        </button>
                        <span className="font-mono text-mono-md text-light-on-surface-variant">
                          {peer.handle}
                        </span>
                        <span className="font-mono text-mono-md text-light-primary tabular-nums">
                          {match.sharedTags.length} shared{' '}
                          {match.sharedTags.length === 1 ? 'tag' : 'tags'} ·{' '}
                          {match.score}% match
                        </span>
                      </div>
                      <p className="text-body-sm text-light-on-surface-variant">
                        {peer.role} · {peer.city} · {peer.activeStatus}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-mono-md px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant shrink-0">
                    Peer Match
                  </span>
                </div>

                <p className="text-body-md text-light-on-surface-variant text-pretty">
                  “{peer.connectionIntent}”
                </p>

                <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {peer.interestTags.map((tag) => {
                      const isShared = match.sharedTags.includes(tag);
                      return (
                        <span
                          key={tag}
                          className={`px-2.5 py-0.5 rounded-full text-label-md ${
                            isShared
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-light-surface-container-low text-light-on-surface-variant'
                          }`}
                        >
                          {tag}
                        </span>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDmDrawer(peer)}
                    className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap cursor-pointer"
                  >
                    Say Hi / Connect
                  </button>
                </footer>
              </article>
            );
          })}

          {entries.length === 0 && (
            <div
              id="feed-empty-state"
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3"
            >
              <span className="w-11 h-11 rounded-full bg-light-surface-container flex items-center justify-center text-light-primary">
                <span
                  className="material-symbols-outlined text-[24px]"
                  aria-hidden="true"
                >
                  filter_alt_off
                </span>
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                No circles or peers match those exact filters yet
              </h2>
              <p className="text-body-md text-light-on-surface-variant max-w-md text-pretty">
                Try clearing one of your intent or topic filters, or broaden your
                search to include online circles.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={onResetAllFilters}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
                >
                  Clear All Filters
                </button>
                <button
                  type="button"
                  onClick={onBroadenToOnline}
                  className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
                >
                  Broaden to Online
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
