import { useEffect, useRef, useState } from 'react';
import {
  CURATED_INTEREST_CATALOG,
  LOOKING_FOR_OPTIONS,
} from '../data/seedData';
import { INPUT_LIMITS, validateTextRange } from '../services/guardrails';
import { LookingForOption, User } from '../types';

interface OnboardingModalProps {
  isOpen: boolean;
  currentUser: User;
  onClose: () => void;
  onSaveProfile: (updates: Partial<User>) => void;
}

export function OnboardingModal({
  isOpen,
  currentUser,
  onClose,
  onSaveProfile,
}: OnboardingModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedTags, setSelectedTags] = useState<string[]>(
    currentUser.interestTags
  );
  const [customTag, setCustomTag] = useState('');
  const [lookingFor, setLookingFor] = useState<LookingForOption[]>(
    currentUser.lookingFor
  );
  const [city, setCity] = useState(currentUser.city);
  const [timezone, setTimezone] = useState(currentUser.timezone);
  const [icebreaker, setIcebreaker] = useState(currentUser.icebreakerPrompt);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedTags(currentUser.interestTags);
      setLookingFor(currentUser.lookingFor);
      setCity(currentUser.city);
      setTimezone(currentUser.timezone);
      setIcebreaker(currentUser.icebreakerPrompt);
      setError(null);
    }
  }, [isOpen, currentUser]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const toggleTag = (tag: string) => {
    setError(null);
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      if (selectedTags.length >= INPUT_LIMITS.interestMax) {
        setError(`You can pick up to ${INPUT_LIMITS.interestMax} interests.`);
        return;
      }
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleAddCustomTag = () => {
    const trimmed = customTag.trim();
    if (!trimmed) return;
    if (selectedTags.length >= INPUT_LIMITS.interestMax) {
      setError(`You can pick up to ${INPUT_LIMITS.interestMax} interests.`);
      return;
    }
    if (!selectedTags.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedTags([...selectedTags, trimmed]);
    }
    setCustomTag('');
    setError(null);
  };

  const toggleLookingFor = (option: LookingForOption) => {
    setError(null);
    if (lookingFor.includes(option)) {
      setLookingFor(lookingFor.filter((o) => o !== option));
    } else {
      setLookingFor([...lookingFor, option]);
    }
  };

  const handleNextStep = () => {
    if (
      selectedTags.length < INPUT_LIMITS.interestMin ||
      selectedTags.length > INPUT_LIMITS.interestMax
    ) {
      setError(
        `Please select between ${INPUT_LIMITS.interestMin} and ${INPUT_LIMITS.interestMax} interest tags.`
      );
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (lookingFor.length === 0) {
      setError('Select at least one connection mode you are open to.');
      return;
    }
    const iceErr = validateTextRange(
      icebreaker,
      'Icebreaker prompt',
      8,
      INPUT_LIMITS.icebreakerMax
    );
    if (iceErr) {
      setError(iceErr);
      return;
    }

    onSaveProfile({
      interestTags: selectedTags,
      lookingFor,
      city: city.trim() || 'Portland, OR',
      timezone: timezone.trim() || 'America/Los_Angeles (PST)',
      icebreakerPrompt: icebreaker.trim(),
      onboardingCompleted: true,
    });
    onClose();
  };

  const allCatalogTags = Array.from(
    new Set([...CURATED_INTEREST_CATALOG, ...selectedTags])
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="onboarding-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-full max-w-xl rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-0 text-light-on-surface"
    >
      <header className="flex items-center justify-between px-5 py-4 border-b border-light-outline-variant">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-mono-md text-light-primary">
            Step {step} of 2 · Profile Setup
          </span>
          <h2
            id="onboarding-title"
            className="font-headline text-headline-md text-light-on-surface"
          >
            {step === 1
              ? 'Pick 3–8 interests for high-signal matches'
              : 'Set your connection intent & icebreaker'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close setup modal"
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

      {step === 1 ? (
        <div className="p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-body-sm text-light-on-surface-variant">
              Your discovery overlap score uses these tags to rank peers and
              circles.
            </p>
            <span
              className={`font-mono text-mono-md tabular-nums shrink-0 ${
                selectedTags.length < INPUT_LIMITS.interestMin
                  ? 'text-light-tertiary'
                  : 'text-light-primary'
              }`}
            >
              {selectedTags.length}/{INPUT_LIMITS.interestMax} selected
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {allCatalogTags.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1.5 rounded-full border text-label-md transition-colors duration-state-change cursor-pointer ${
                    active
                      ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  {tag} {active ? '✓' : ''}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={customTag}
              maxLength={28}
              onChange={(e) => setCustomTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomTag();
                }
              }}
              placeholder="Add custom interest (e.g., Bookbinding)"
              className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddCustomTag}
              className="px-3.5 py-2 rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-secondary-container cursor-pointer"
            >
              Add Tag
            </button>
          </div>

          {error && (
            <p className="text-body-sm text-light-error" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant text-label-md text-light-on-surface cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              Next: Connection Intent
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleComplete} className="p-5 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-label-md text-light-on-surface">
              What kind of connection are you looking for?
            </label>
            <div className="flex flex-wrap gap-2">
              {LOOKING_FOR_OPTIONS.map((option) => {
                const active = lookingFor.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleLookingFor(option)}
                    className={`px-3 py-1.5 rounded-full border text-label-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    {option} {active ? '✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="onboard-city"
                className="text-label-md text-light-on-surface"
              >
                City
              </label>
              <input
                id="onboard-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="onboard-tz"
                className="text-label-md text-light-on-surface"
              >
                Timezone
              </label>
              <input
                id="onboard-tz"
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor="onboard-icebreaker"
                className="text-label-md text-light-on-surface"
              >
                Your Icebreaker Prompt
              </label>
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                {icebreaker.length}/{INPUT_LIMITS.icebreakerMax}
              </span>
            </div>
            <textarea
              id="onboard-icebreaker"
              rows={2}
              maxLength={INPUT_LIMITS.icebreakerMax}
              value={icebreaker}
              onChange={(e) => {
                setIcebreaker(e.target.value);
                setError(null);
              }}
              placeholder="Give peers an easy way to say hello..."
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-2.5 text-body-md focus:border-light-primary focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-body-sm text-light-error" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 rounded border border-light-outline-variant text-label-md text-light-on-surface cursor-pointer"
            >
              Back
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              Save &amp; Update Matches
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
