import { useState } from 'react';
import { INTENT_PRESETS } from '../data/seedData';
import { INPUT_LIMITS, validateTextRange } from '../services/guardrails';
import { ActiveView, FeedTab, User } from '../types';

interface LeftRailProps {
  currentUser: User;
  activeView: ActiveView;
  activeTab: FeedTab;
  joinedGroupsCount: number;
  unreadMessagesCount: number;
  selectedTopic: string | null;
  onNavigate: (view: ActiveView) => void;
  onSwitchToMeetups: () => void;
  onSelectTopic: (topic: string | null) => void;
  onUpdateIntent: (intent: string) => void;
  onOpenOnboarding: () => void;
}

export function LeftRail({
  currentUser,
  activeView,
  activeTab,
  joinedGroupsCount,
  unreadMessagesCount,
  selectedTopic,
  onNavigate,
  onSwitchToMeetups,
  onSelectTopic,
  onUpdateIntent,
  onOpenOnboarding,
}: LeftRailProps) {
  const [editingIntent, setEditingIntent] = useState(false);
  const [customIntent, setCustomIntent] = useState(currentUser.connectionIntent);
  const [intentError, setIntentError] = useState<string | null>(null);

  const isDiscoverActive = activeView === 'discover' && activeTab !== 'meetups';
  const isMeetupsActive = activeView === 'discover' && activeTab === 'meetups';

  return (
    <aside
      className="hidden md:flex flex-col gap-gutter-md sticky top-20"
      aria-label="Primary navigation and filters"
    >
      {/* Primary Nav */}
      <nav
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-2 flex flex-col gap-1"
        aria-label="Workspace sections"
      >
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          aria-current={isDiscoverActive ? 'page' : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-sm font-body text-label-lg transition-colors duration-state-change text-left cursor-pointer ${
            isDiscoverActive
              ? 'bg-light-secondary-container text-light-on-secondary-container'
              : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              isDiscoverActive ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            explore
          </span>
          <span className="whitespace-nowrap">Discover</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('groups')}
          aria-current={activeView === 'groups' ? 'page' : undefined}
          className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-sm font-body text-label-lg transition-colors duration-state-change text-left cursor-pointer ${
            activeView === 'groups'
              ? 'bg-light-secondary-container text-light-on-secondary-container'
              : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
          }`}
        >
          <span className="flex items-center gap-3">
            <span
              className={`material-symbols-outlined text-[20px] ${
                activeView === 'groups' ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              groups
            </span>
            <span className="whitespace-nowrap">My Groups</span>
          </span>
          <span className="font-mono text-mono-md tabular-nums">
            {joinedGroupsCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('messages')}
          aria-current={activeView === 'messages' ? 'page' : undefined}
          className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-sm font-body text-label-lg transition-colors duration-state-change text-left cursor-pointer ${
            activeView === 'messages'
              ? 'bg-light-secondary-container text-light-on-secondary-container'
              : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
          }`}
        >
          <span className="flex items-center gap-3">
            <span
              className={`material-symbols-outlined text-[20px] ${
                activeView === 'messages' ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              chat_bubble_outline
            </span>
            <span className="whitespace-nowrap">Messages</span>
          </span>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {unreadMessagesCount}
          </span>
        </button>

        <button
          type="button"
          onClick={onSwitchToMeetups}
          aria-current={isMeetupsActive ? 'page' : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-sm font-body text-label-lg transition-colors duration-state-change text-left cursor-pointer ${
            isMeetupsActive
              ? 'bg-light-secondary-container text-light-on-secondary-container'
              : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              isMeetupsActive ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            calendar_today
          </span>
          <span className="whitespace-nowrap">Events / Meetups</span>
        </button>
      </nav>

      {/* Quick Interest Tag Filters */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-label-md text-light-on-surface-variant uppercase tracking-wider">
            Your Interests
          </h2>
          <div className="flex items-center gap-2">
            {selectedTopic && (
              <button
                id="clear-rail-tags"
                type="button"
                onClick={() => onSelectTopic(null)}
                className="text-label-sm text-light-primary hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="text-label-sm text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Setup
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5" id="rail-interest-tags">
          {currentUser.interestTags.map((topic) => {
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onSelectTopic(active ? null : topic);
                  if (activeView !== 'discover') {
                    onNavigate('discover');
                  }
                }}
                className={`px-2.5 py-1 rounded-full border text-label-md transition-colors duration-state-change cursor-pointer ${
                  active
                    ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                    : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact "Your Connection Intent" Status Card */}
      <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
        <header className="flex items-center justify-between gap-2">
          <h2 className="text-label-md text-light-on-surface">
            Your Connection Intent
          </h2>
          <button
            id="toggle-intent-edit"
            type="button"
            onClick={() => {
              setCustomIntent(currentUser.connectionIntent);
              setIntentError(null);
              setEditingIntent((prev) => !prev);
            }}
            className="text-label-sm text-light-primary hover:underline cursor-pointer"
          >
            {editingIntent ? 'Done' : 'Edit'}
          </button>
        </header>

        <p
          id="intent-display-text"
          className="text-body-sm text-light-on-surface-variant text-pretty"
        >
          {currentUser.connectionIntent}
        </p>

        <p className="font-mono text-mono-md text-light-primary">
          {currentUser.lookingFor.join(' · ')}
        </p>

        {editingIntent && (
          <div
            id="intent-presets"
            className="flex flex-col gap-1.5 pt-2 border-t border-light-outline-variant"
          >
            {INTENT_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  onUpdateIntent(preset.text);
                  setCustomIntent(preset.text);
                  setIntentError(null);
                  setEditingIntent(false);
                }}
                className="text-left px-2.5 py-1.5 rounded bg-light-surface-container-low hover:bg-light-secondary-container text-body-sm text-light-on-surface transition-colors duration-state-change cursor-pointer"
              >
                {preset.label}
              </button>
            ))}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const err = validateTextRange(
                  customIntent,
                  'Connection intent',
                  8,
                  INPUT_LIMITS.icebreakerMax
                );
                if (err) {
                  setIntentError(err);
                  return;
                }
                onUpdateIntent(customIntent.trim());
                setIntentError(null);
                setEditingIntent(false);
              }}
              className="flex flex-col gap-1.5 pt-1.5"
            >
              <textarea
                rows={2}
                maxLength={INPUT_LIMITS.icebreakerMax}
                value={customIntent}
                onChange={(e) => {
                  setCustomIntent(e.target.value);
                  setIntentError(null);
                }}
                aria-label="Custom connection intent"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-2 text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              {intentError && (
                <p className="text-body-sm text-light-error">{intentError}</p>
              )}
              <button
                type="submit"
                className="self-end px-3 py-1 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
              >
                Save Intent
              </button>
            </form>
          </div>
        )}
      </article>
    </aside>
  );
}
