import { useEffect, useMemo, useRef, useState } from 'react';
import {
  INPUT_LIMITS,
  checkRateLimit,
  validateTextRange,
} from '../services/guardrails';
import {
  buildIcebreakerSuggestions,
  scoreUserMatch,
} from '../services/matching';
import { User } from '../types';

interface DmDrawerProps {
  isOpen: boolean;
  currentUser: User;
  peer: User | null;
  overridePrompt?: string;
  onClose: () => void;
  onSendNote: (recipientId: string, starterMessage: string) => void;
  onOpenMessages: () => void;
  onReportPeer: (peer: User) => void;
}

export function DmDrawer({
  isOpen,
  currentUser,
  peer,
  overridePrompt,
  onClose,
  onSendNote,
  onOpenMessages,
  onReportPeer,
}: DmDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [noteText, setNoteText] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const match = useMemo(() => {
    if (!peer) return null;
    return scoreUserMatch(currentUser, peer);
  }, [currentUser, peer]);

  const icebreakers = useMemo(() => {
    if (!peer || !match) return [];
    return buildIcebreakerSuggestions(currentUser, peer, match.sharedTags);
  }, [currentUser, peer, match]);

  useEffect(() => {
    if (!isOpen || !peer) return;
    setNoteText(overridePrompt || icebreakers[0] || peer.icebreakerPrompt);
    setSent(false);
    setError(null);
  }, [isOpen, peer, overridePrompt, icebreakers]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleSend = () => {
    if (!peer) return;
    const validationErr = validateTextRange(
      noteText,
      'Introduction note',
      INPUT_LIMITS.dmBodyMin,
      INPUT_LIMITS.dmBodyMax
    );
    if (validationErr) {
      setError(validationErr);
      return;
    }

    const rate = checkRateLimit('send_dm', 5, 60_000, 2_000);
    if (!rate.allowed) {
      setError(rate.reason || 'Please wait before sending another note.');
      return;
    }

    onSendNote(peer.id, noteText.trim());
    setError(null);
    setSent(true);
  };

  return (
    <dialog
      ref={dialogRef}
      id="dm-drawer"
      aria-labelledby="dm-drawer-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-0 ml-auto h-full max-h-none w-full max-w-md rounded-none sm:rounded-l-md border-l border-light-outline-variant bg-light-surface-container-lowest p-0 text-light-on-surface"
    >
      <div className="min-h-full flex flex-col justify-between">
        <div>
          <header className="flex items-center justify-between px-5 py-4 border-b border-light-outline-variant">
            <div className="flex flex-col gap-0.5">
              <h2
                id="dm-drawer-title"
                className="text-title-md text-light-on-surface"
              >
                Say Hi to {peer?.name || 'Peer'}
              </h2>
              {peer && match && (
                <span
                  id="dm-drawer-subtitle"
                  className="font-mono text-mono-md text-light-on-surface-variant"
                >
                  {match.sharedTags.length} shared interests · {peer.city}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close message drawer"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-[20px]"
                aria-hidden="true"
              >
                close
              </span>
            </button>
          </header>

          <div className="p-5 flex flex-col gap-4">
            <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
              <span className="text-label-md text-light-primary">
                One-Click Icebreakers
              </span>
              <p className="text-body-sm text-light-on-surface-variant">
                Pick a starter prompt or customize your own. Messages are
                private and low-pressure—no read receipts.
              </p>
              <div className="flex flex-col gap-1.5">
                {icebreakers.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setNoteText(prompt);
                      setError(null);
                    }}
                    className="text-left p-2 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary text-body-sm text-light-on-surface transition-colors cursor-pointer"
                  >
                    “{prompt}”
                  </button>
                ))}
              </div>
            </div>

            {sent && (
              <div
                id="dm-sent-banner"
                className="p-3 rounded bg-light-secondary-container text-light-on-secondary-container text-body-sm flex items-center justify-between gap-2"
              >
                <span>Note sent! You’ll find this thread in Messages.</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMessages();
                  }}
                  className="text-label-md text-light-primary hover:underline shrink-0 cursor-pointer"
                >
                  Open Messages
                </button>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="dm-textarea"
                  className="text-label-md text-light-on-surface"
                >
                  Your note
                </label>
                <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                  {noteText.length}/{INPUT_LIMITS.dmBodyMax}
                </span>
              </div>
              <textarea
                id="dm-textarea"
                rows={4}
                maxLength={INPUT_LIMITS.dmBodyMax}
                value={noteText}
                onChange={(e) => {
                  setNoteText(e.target.value);
                  setError(null);
                }}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-3 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              {error && (
                <p className="text-body-sm text-light-error" role="alert">
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>

        <footer className="px-5 py-4 border-t border-light-outline-variant flex items-center justify-between gap-2 bg-light-surface-container-low">
          {peer ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onReportPeer(peer);
              }}
              className="text-label-sm text-light-on-surface-variant hover:text-light-error cursor-pointer"
            >
              Report / Block
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSend}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
            >
              Send Icebreaker
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}
