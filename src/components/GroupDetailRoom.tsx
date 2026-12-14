import { useState } from 'react';
import {
  INPUT_LIMITS,
  checkRateLimit,
  validateTextRange,
} from '../services/guardrails';
import { Group, ThreadPost, User } from '../types';
import { ResilientImage } from './ResilientImage';

interface GroupDetailRoomProps {
  groups: Group[];
  selectedGroupId: string;
  currentUser: User;
  usersById: Record<string, User>;
  posts: ThreadPost[];
  blockedUserIds: string[];
  onSelectGroup: (groupId: string) => void;
  onToggleJoin: (groupId: string) => void;
  onToggleRsvp: (groupId: string) => void;
  onCreateThread: (groupId: string, title: string, body: string) => void;
  onAddReply: (postId: string, body: string) => void;
  onBackToFeed: () => void;
  onOpenPeerProfile: (userId: string) => void;
  onOpenDmDrawer: (peer: User) => void;
  onReportTarget: (
    targetType: 'group' | 'post',
    targetId: string,
    targetLabel: string
  ) => void;
}

export function GroupDetailRoom({
  groups,
  selectedGroupId,
  currentUser,
  usersById,
  posts,
  blockedUserIds,
  onSelectGroup,
  onToggleJoin,
  onToggleRsvp,
  onCreateThread,
  onAddReply,
  onBackToFeed,
  onOpenPeerProfile,
  onOpenDmDrawer,
  onReportTarget,
}: GroupDetailRoomProps) {
  const [threadTitle, setThreadTitle] = useState('');
  const [threadBody, setThreadBody] = useState('');
  const [threadError, setThreadError] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  const [activeReplyPostId, setActiveReplyPostId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);

  const activeGroup =
    groups.find((g) => g.id === selectedGroupId) || groups[0];

  if (!activeGroup) {
    return (
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
        <h1 className="font-headline text-headline-md text-light-on-surface">
          No circles available yet
        </h1>
        <button
          type="button"
          onClick={onBackToFeed}
          className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md cursor-pointer"
        >
          Back to Discover
        </button>
      </section>
    );
  }

  const isJoined = activeGroup.memberIds.includes(currentUser.id);
  const isRsvped = activeGroup.rsvpedMemberIds.includes(currentUser.id);
  const host = usersById[activeGroup.hostId];
  const groupPosts = posts.filter(
    (p) => p.groupId === activeGroup.id && !blockedUserIds.includes(p.authorId)
  );
  const members = activeGroup.memberIds
    .map((id) => usersById[id])
    .filter((u): u is User => Boolean(u) && !blockedUserIds.includes(u.id));

  const modeLabel =
    activeGroup.locationMode.charAt(0).toUpperCase() +
    activeGroup.locationMode.slice(1);

  const handleSubmitThread = (e: React.FormEvent) => {
    e.preventDefault();
    const titleErr = validateTextRange(
      threadTitle,
      'Thread title',
      INPUT_LIMITS.threadTitleMin,
      INPUT_LIMITS.threadTitleMax
    );
    if (titleErr) {
      setThreadError(titleErr);
      return;
    }
    const bodyErr = validateTextRange(
      threadBody,
      'Thread body',
      INPUT_LIMITS.threadBodyMin,
      INPUT_LIMITS.threadBodyMax
    );
    if (bodyErr) {
      setThreadError(bodyErr);
      return;
    }

    const rate = checkRateLimit('create_thread', 4, 60_000, 3_000);
    if (!rate.allowed) {
      setThreadError(rate.reason || 'Please wait before posting again.');
      return;
    }

    onCreateThread(activeGroup.id, threadTitle.trim(), threadBody.trim());
    setThreadTitle('');
    setThreadBody('');
    setThreadError(null);
    setComposerOpen(false);
  };

  const handleSubmitReply = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const err = validateTextRange(
      replyDraft,
      'Reply',
      INPUT_LIMITS.replyBodyMin,
      INPUT_LIMITS.replyBodyMax
    );
    if (err) {
      setReplyError(err);
      return;
    }
    const rate = checkRateLimit('create_reply', 6, 60_000, 2_000);
    if (!rate.allowed) {
      setReplyError(rate.reason || 'Please wait before replying again.');
      return;
    }

    onAddReply(postId, replyDraft.trim());
    setReplyDraft('');
    setReplyError(null);
    setActiveReplyPostId(null);
  };

  return (
    <section
      className="min-w-0 flex flex-col gap-gutter-md"
      aria-label="Group directory and detail room"
    >
      {/* Breadcrumb & Group Directory Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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

        <div className="flex flex-wrap items-center gap-1.5">
          {groups.map((g) => {
            const active = g.id === activeGroup.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onSelectGroup(g.id)}
                className={`px-3 py-1 rounded-full border text-label-md transition-colors duration-state-change cursor-pointer ${
                  active
                    ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-outline'
                }`}
              >
                {g.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Group Hero Room Card */}
      <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px]">
          <div className="p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`font-mono text-mono-md px-2 py-0.5 rounded ${
                    activeGroup.locationMode === 'online'
                      ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                      : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  {modeLabel} · {activeGroup.category}
                </span>
                <span className="font-mono text-mono-md text-light-on-surface-variant">
                  Hosted by {host?.name || 'Community Member'}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onReportTarget('group', activeGroup.id, activeGroup.title)
                }
                className="text-label-sm text-light-on-surface-variant hover:text-light-error cursor-pointer"
              >
                Report group
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                {activeGroup.title}
              </h1>
              <p className="text-body-md text-light-on-surface-variant max-w-prose text-pretty">
                {activeGroup.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {activeGroup.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant text-label-md"
                >
                  {tag}
                </span>
              ))}
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                {activeGroup.memberIds.length} members · {activeGroup.city}
              </span>
              <button
                type="button"
                onClick={() => onToggleJoin(activeGroup.id)}
                className={`px-4 py-2 rounded text-label-md transition-colors duration-state-change cursor-pointer ${
                  isJoined
                    ? 'bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant'
                    : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                }`}
              >
                {isJoined ? 'Joined Circle ✓ (Leave)' : 'Join Circle'}
              </button>
            </footer>
          </div>

          <div className="hidden lg:block bg-light-surface-container-low border-l border-light-outline-variant">
            <ResilientImage
              src={activeGroup.imageUrl}
              alt={activeGroup.imageAlt || activeGroup.title}
              fallbackLabel={activeGroup.title}
              variant="cover"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </article>

      {/* Next Meetup Logistics Card */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-[18px] text-light-primary"
              aria-hidden="true"
            >
              event
            </span>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Next Gathering
            </h2>
          </div>
          <p className="font-mono text-mono-md text-light-on-surface">
            {activeGroup.nextMeetupDate}
          </p>
          <p className="text-body-sm text-light-on-surface-variant">
            {activeGroup.meetupLocation}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onToggleRsvp(activeGroup.id)}
          className={`px-4 py-2 rounded text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
            isRsvped
              ? 'bg-light-secondary-container text-light-on-secondary-container border border-light-primary'
              : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
          }`}
        >
          {isRsvped ? 'Going · RSVP Confirmed ✓' : 'RSVP to Meetup'}
        </button>
      </section>

      {/* Discussion Threads & Replies */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Discussion Threads
            </h2>
            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
              {groupPosts.length} {groupPosts.length === 1 ? 'thread' : 'threads'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setComposerOpen((prev) => !prev);
              setThreadError(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              {composerOpen ? 'close' : 'edit_note'}
            </span>
            <span>{composerOpen ? 'Cancel Thread' : 'New Thread'}</span>
          </button>
        </header>

        {composerOpen && (
          <form
            onSubmit={handleSubmitThread}
            className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3"
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="thread-title-input"
                  className="text-label-md text-light-on-surface"
                >
                  Thread title
                </label>
                <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                  {threadTitle.length}/{INPUT_LIMITS.threadTitleMax}
                </span>
              </div>
              <input
                id="thread-title-input"
                type="text"
                maxLength={INPUT_LIMITS.threadTitleMax}
                value={threadTitle}
                onChange={(e) => {
                  setThreadTitle(e.target.value);
                  setThreadError(null);
                }}
                placeholder="e.g., Sunday walking route or reading question..."
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="thread-body-input"
                  className="text-label-md text-light-on-surface"
                >
                  Message
                </label>
                <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                  {threadBody.length}/{INPUT_LIMITS.threadBodyMax}
                </span>
              </div>
              <textarea
                id="thread-body-input"
                rows={3}
                maxLength={INPUT_LIMITS.threadBodyMax}
                value={threadBody}
                onChange={(e) => {
                  setThreadBody(e.target.value);
                  setThreadError(null);
                }}
                placeholder={`Share an update, question, or resource with ${activeGroup.title}...`}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-3 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>

            {threadError && (
              <p className="text-body-sm text-light-error" role="alert">
                {threadError}
              </p>
            )}

            <div className="flex items-center justify-between gap-3">
              <span className="text-body-sm text-light-on-surface-variant">
                Posting as {currentUser.name}
              </span>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container cursor-pointer"
              >
                Publish Thread
              </button>
            </div>
          </form>
        )}

        {groupPosts.length === 0 ? (
          <div className="p-6 rounded bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-2">
            <p className="font-headline text-headline-sm text-light-on-surface">
              No discussion threads yet
            </p>
            <p className="text-body-sm text-light-on-surface-variant">
              Start the first thread to introduce yourself or coordinate the next meetup.
            </p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-light-outline-variant">
            {groupPosts.map((post) => {
              const author = usersById[post.authorId];
              const visibleReplies = post.replies.filter(
                (r) => !blockedUserIds.includes(r.authorId)
              );
              const isReplying = activeReplyPostId === post.id;

              return (
                <article key={post.id} className="py-5 first:pt-2 last:pb-0 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() =>
                          author &&
                          author.id !== currentUser.id &&
                          onOpenPeerProfile(author.id)
                        }
                        className="w-9 h-9 rounded-full overflow-hidden border border-light-outline-variant shrink-0 cursor-pointer"
                      >
                        <ResilientImage
                          src={author?.avatar}
                          alt={author?.name || 'Member'}
                          fallbackLabel={author?.name || 'Member'}
                          variant="avatar"
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <div className="min-w-0">
                        <h3 className="font-headline text-headline-sm text-light-on-surface">
                          {post.title}
                        </h3>
                        <p className="font-mono text-mono-md text-light-on-surface-variant">
                          {author?.name || 'Member'} · {post.createdAt}
                        </p>
                      </div>
                    </div>

                    {post.authorId !== currentUser.id && (
                      <button
                        type="button"
                        onClick={() =>
                          onReportTarget('post', post.id, post.title)
                        }
                        className="text-label-sm text-light-on-surface-variant hover:text-light-error shrink-0 cursor-pointer"
                      >
                        Report
                      </button>
                    )}
                  </div>

                  <p className="text-body-md text-light-on-surface-variant text-pretty pl-12">
                    {post.body}
                  </p>

                  {/* Replies List */}
                  {visibleReplies.length > 0 && (
                    <div className="pl-12 flex flex-col gap-2.5 pt-1">
                      {visibleReplies.map((reply) => {
                        const replyAuthor = usersById[reply.authorId];
                        return (
                          <div
                            key={reply.id}
                            className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-label-md text-light-on-surface">
                                {replyAuthor?.name || 'Member'}
                              </span>
                              <span className="font-mono text-mono-md text-light-on-surface-variant">
                                {reply.createdAt}
                              </span>
                            </div>
                            <p className="text-body-sm text-light-on-surface-variant text-pretty">
                              {reply.body}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Inline Reply Toggle & Form */}
                  <div className="pl-12">
                    {!isReplying ? (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveReplyPostId(post.id);
                          setReplyDraft('');
                          setReplyError(null);
                        }}
                        className="inline-flex items-center gap-1 text-label-md text-light-primary hover:underline cursor-pointer"
                      >
                        <span
                          className="material-symbols-outlined text-[16px]"
                          aria-hidden="true"
                        >
                          reply
                        </span>
                        <span>
                          Reply ({visibleReplies.length})
                        </span>
                      </button>
                    ) : (
                      <form
                        onSubmit={(e) => handleSubmitReply(e, post.id)}
                        className="flex flex-col gap-2 pt-1"
                      >
                        <textarea
                          rows={2}
                          maxLength={INPUT_LIMITS.replyBodyMax}
                          value={replyDraft}
                          onChange={(e) => {
                            setReplyDraft(e.target.value);
                            setReplyError(null);
                          }}
                          placeholder="Write a thoughtful reply..."
                          aria-label="Reply text"
                          className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-2.5 text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                        />
                        {replyError && (
                          <p className="text-body-sm text-light-error" role="alert">
                            {replyError}
                          </p>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                            {replyDraft.length}/{INPUT_LIMITS.replyBodyMax}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveReplyPostId(null);
                                setReplyError(null);
                              }}
                              className="px-3 py-1 rounded border border-light-outline-variant text-label-md text-light-on-surface cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-3 py-1 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container cursor-pointer"
                            >
                              Post Reply
                            </button>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Circle Members Preview */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Members in This Circle ({members.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between gap-3 p-3 rounded bg-light-surface-container-low border border-light-outline-variant"
            >
              <button
                type="button"
                onClick={() =>
                  member.id !== currentUser.id && onOpenPeerProfile(member.id)
                }
                className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden border border-light-outline-variant shrink-0">
                  <ResilientImage
                    src={member.avatar}
                    alt={member.name}
                    fallbackLabel={member.name}
                    variant="avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-title-md text-light-on-surface truncate">
                    {member.name}
                  </p>
                  <p className="font-mono text-mono-md text-light-on-surface-variant truncate">
                    {member.id === activeGroup.hostId ? 'Circle Host' : member.role}
                  </p>
                </div>
              </button>
              {member.id !== currentUser.id && (
                <button
                  type="button"
                  onClick={() => onOpenDmDrawer(member)}
                  className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-primary hover:bg-light-secondary-container transition-colors duration-state-change shrink-0 cursor-pointer"
                >
                  Say Hi
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}
