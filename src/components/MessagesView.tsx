import { useMemo, useState } from 'react';
import {
  INPUT_LIMITS,
  checkRateLimit,
  validateTextRange,
} from '../services/guardrails';
import { DirectMessage, User } from '../types';
import { ResilientImage } from './ResilientImage';

interface MessagesViewProps {
  currentUserId: string;
  usersById: Record<string, User>;
  messages: DirectMessage[];
  blockedUserIds: string[];
  selectedPeerId: string;
  onSelectPeer: (peerId: string) => void;
  onSendMessage: (recipientId: string, starterMessage: string) => void;
  onBackToFeed: () => void;
  onOpenPeerProfile: (peerId: string) => void;
  onReportPeer: (peer: User) => void;
}

export function MessagesView({
  currentUserId,
  usersById,
  messages,
  blockedUserIds,
  selectedPeerId,
  onSelectPeer,
  onSendMessage,
  onBackToFeed,
  onOpenPeerProfile,
  onReportPeer,
}: MessagesViewProps) {
  const [replyText, setReplyText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const conversations = useMemo(() => {
    const map = new Map<string, DirectMessage[]>();
    for (const msg of messages) {
      const otherId =
        msg.senderId === currentUserId ? msg.recipientId : msg.senderId;
      if (blockedUserIds.includes(otherId)) continue;
      const list = map.get(otherId) || [];
      list.push(msg);
      map.set(otherId, list);
    }

    return Array.from(map.entries()).map(([peerId, msgs]) => {
      const peer = usersById[peerId];
      const hasUnread = msgs.some(
        (m) => m.recipientId === currentUserId && m.read === false
      );
      return {
        peerId,
        peer,
        messages: msgs,
        hasUnread,
      };
    });
  }, [messages, currentUserId, blockedUserIds, usersById]);

  const activeConversation =
    conversations.find((c) => c.peerId === selectedPeerId) || conversations[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation) return;
    const err = validateTextRange(
      replyText,
      'Message',
      INPUT_LIMITS.dmBodyMin,
      INPUT_LIMITS.dmBodyMax
    );
    if (err) {
      setError(err);
      return;
    }

    const rate = checkRateLimit('send_dm', 5, 60_000, 2_000);
    if (!rate.allowed) {
      setError(rate.reason || 'Please wait before sending another message.');
      return;
    }

    onSendMessage(activeConversation.peerId, replyText.trim());
    setReplyText('');
    setError(null);
  };

  return (
    <section
      className="min-w-0 flex flex-col gap-gutter-md"
      aria-label="Direct messages"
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

        <span className="font-mono text-mono-md text-light-on-surface-variant">
          Private · No read receipts
        </span>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden grid grid-cols-1 sm:grid-cols-[240px_1fr] min-h-[460px]">
        {/* Threads Sidebar */}
        <div className="border-b sm:border-b-0 sm:border-r border-light-outline-variant flex flex-col">
          <div className="px-4 py-3 border-b border-light-outline-variant">
            <h1 className="font-headline text-headline-sm text-light-on-surface">
              Messages
            </h1>
          </div>
          <div className="flex flex-col divide-y divide-light-outline-variant">
            {conversations.map(({ peerId, peer, messages: msgs, hasUnread }) => {
              const active = activeConversation?.peerId === peerId;
              const lastMsg = msgs[msgs.length - 1];
              const name = peer?.name || 'Member';
              return (
                <button
                  key={peerId}
                  type="button"
                  onClick={() => onSelectPeer(peerId)}
                  className={`p-3.5 flex items-start gap-2.5 text-left transition-colors duration-state-change cursor-pointer ${
                    active
                      ? 'bg-light-secondary-container'
                      : 'hover:bg-light-surface-container-low'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-light-outline-variant shrink-0">
                    <ResilientImage
                      src={peer?.avatar}
                      alt={name}
                      fallbackLabel={name}
                      variant="avatar"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-title-md text-light-on-surface truncate">
                        {name}
                      </span>
                      {hasUnread && (
                        <span className="font-mono text-mono-md text-light-primary shrink-0">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-body-sm text-light-on-surface-variant truncate">
                      {lastMsg ? lastMsg.starterMessage : peer?.city}
                    </p>
                  </div>
                </button>
              );
            })}

            {conversations.length === 0 && (
              <p className="p-4 text-body-sm text-light-on-surface-variant">
                No conversations yet. Say hi to a peer from the Discovery Feed.
              </p>
            )}
          </div>
        </div>

        {/* Active Conversation */}
        {activeConversation && activeConversation.peer ? (
          <div className="flex flex-col justify-between">
            <header className="px-5 py-3.5 border-b border-light-outline-variant flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  onOpenPeerProfile(activeConversation.peer!.id)
                }
                className="flex items-center gap-3 text-left group cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden border border-light-outline-variant shrink-0">
                  <ResilientImage
                    src={activeConversation.peer.avatar}
                    alt={activeConversation.peer.name}
                    fallbackLabel={activeConversation.peer.name}
                    variant="avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-title-md text-light-on-surface group-hover:text-light-primary transition-colors">
                    {activeConversation.peer.name}
                  </h2>
                  <p className="font-mono text-mono-md text-light-on-surface-variant">
                    {activeConversation.peer.handle} ·{' '}
                    {activeConversation.peer.city}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onReportPeer(activeConversation.peer!)}
                className="text-label-sm text-light-on-surface-variant hover:text-light-error cursor-pointer"
              >
                Report / Block
              </button>
            </header>

            <div className="p-5 flex-1 flex flex-col gap-3 overflow-y-auto max-h-[340px]">
              {activeConversation.messages.map((msg) => {
                const isMe = msg.senderId === currentUserId;
                return (
                  <div
                    key={msg.id}
                    className={`max-w-[85%] rounded-md px-3.5 py-2.5 flex flex-col gap-1 ${
                      isMe
                        ? 'self-end bg-light-primary text-light-on-primary'
                        : 'self-start bg-light-surface-container-low border border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    <p className="text-body-md text-pretty">
                      {msg.starterMessage}
                    </p>
                    <span
                      className={`font-mono text-mono-md ${
                        isMe
                          ? 'text-light-on-primary/80'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {msg.createdAt}
                    </span>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={INPUT_LIMITS.dmBodyMax}
                  value={replyText}
                  onChange={(e) => {
                    setReplyText(e.target.value);
                    setError(null);
                  }}
                  placeholder={`Write a low-pressure note to ${activeConversation.peer.name}...`}
                  aria-label="Reply message"
                  className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
                >
                  Send
                </button>
              </div>
              {error && (
                <p className="text-body-sm text-light-error" role="alert">
                  {error}
                </p>
              )}
            </form>
          </div>
        ) : (
          <div className="p-8 flex flex-col items-center justify-center text-center gap-2">
            <p className="text-body-md text-light-on-surface-variant">
              Select a conversation or say hi from the Discovery Feed.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
