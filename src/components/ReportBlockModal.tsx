import { useEffect, useRef, useState } from 'react';
import { REPORT_REASONS } from '../services/guardrails';

interface ReportBlockModalProps {
  isOpen: boolean;
  targetType: 'user' | 'group' | 'post';
  targetLabel: string;
  canBlockUser: boolean;
  onClose: () => void;
  onSubmitReport: (reason: string, details: string, alsoBlock: boolean) => void;
}

export function ReportBlockModal({
  isOpen,
  targetType,
  targetLabel,
  canBlockUser,
  onClose,
  onSubmitReport,
}: ReportBlockModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(canBlockUser);

  useEffect(() => {
    if (isOpen) {
      setReason(REPORT_REASONS[0]);
      setDetails('');
      setAlsoBlock(canBlockUser);
    }
  }, [isOpen, canBlockUser]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitReport(reason, details.trim(), alsoBlock);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="report-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-0 text-light-on-surface"
    >
      <header className="flex items-center justify-between px-5 py-4 border-b border-light-outline-variant">
        <h2
          id="report-modal-title"
          className="font-headline text-headline-md text-light-on-surface"
        >
          Report {targetType}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close report dialog"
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

      <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
        <p className="text-body-sm text-light-on-surface-variant">
          Submitting a safety report for{' '}
          <span className="font-bold text-light-on-surface">{targetLabel}</span>.
          Reports are queued for community review.
        </p>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="report-reason"
            className="text-label-md text-light-on-surface"
          >
            Reason
          </label>
          <select
            id="report-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
          >
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="report-details"
            className="text-label-md text-light-on-surface"
          >
            Optional context
          </label>
          <textarea
            id="report-details"
            rows={3}
            maxLength={300}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Share anything helpful for moderation..."
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-2.5 text-body-md focus:border-light-primary focus:outline-none"
          />
        </div>

        {canBlockUser && (
          <label className="flex items-center gap-2 text-body-sm text-light-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={alsoBlock}
              onChange={(e) => setAlsoBlock(e.target.checked)}
              className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
            />
            <span>Also block this person from my feed and messages</span>
          </label>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-light-outline-variant text-label-md text-light-on-surface cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-light-error text-light-on-error text-label-md cursor-pointer"
          >
            Submit Report
          </button>
        </div>
      </form>
    </dialog>
  );
}
