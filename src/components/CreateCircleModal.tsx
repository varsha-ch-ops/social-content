import { useEffect, useRef, useState } from 'react';
import { LOOKING_FOR_OPTIONS } from '../data/seedData';
import {
  INPUT_LIMITS,
  checkRateLimit,
  validateTextRange,
} from '../services/guardrails';
import { LocationMode, LookingForOption } from '../types';

interface CreateCircleModalProps {
  isOpen: boolean;
  availableTopics: string[];
  defaultCity: string;
  onClose: () => void;
  onPublish: (data: {
    title: string;
    description: string;
    category: LookingForOption;
    locationMode: LocationMode;
    city: string;
    tags: string[];
    scheduleLabel: string;
    meetupLocation: string;
  }) => void;
}

export function CreateCircleModal({
  isOpen,
  availableTopics,
  defaultCity,
  onClose,
  onPublish,
}: CreateCircleModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState('');
  const [locationMode, setLocationMode] = useState<LocationMode>('local');
  const [category, setCategory] = useState<LookingForOption>('Casual circles');
  const [city, setCity] = useState(defaultCity);
  const [selectedTags, setSelectedTags] = useState<string[]>(
    availableTopics.slice(0, 2)
  );
  const [schedule, setSchedule] = useState('Saturdays · 9:30 AM');
  const [meetupLocation, setMeetupLocation] = useState(
    'Heart Coffee, East Burnside'
  );
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      setError(null);
      setCity(defaultCity);
      setSelectedTags(availableTopics.slice(0, 2));
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen, defaultCity, availableTopics]);

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      if (selectedTags.length <= 1) return;
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else if (selectedTags.length < 4) {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const titleErr = validateTextRange(
      title,
      'Circle title',
      INPUT_LIMITS.groupTitleMin,
      INPUT_LIMITS.groupTitleMax
    );
    if (titleErr) {
      setError(titleErr);
      return;
    }
    const descErr = validateTextRange(
      description,
      'Description',
      INPUT_LIMITS.groupDescMin,
      INPUT_LIMITS.groupDescMax
    );
    if (descErr) {
      setError(descErr);
      return;
    }
    const rate = checkRateLimit('create_group', 3, 60_000, 3_000);
    if (!rate.allowed) {
      setError(rate.reason || 'Please wait before creating another circle.');
      return;
    }

    onPublish({
      title: title.trim(),
      description: description.trim(),
      category,
      locationMode,
      city:
        locationMode === 'online'
          ? 'Remote'
          : city.trim() || defaultCity || 'Portland, OR',
      tags: selectedTags.length > 0 ? selectedTags : ['Community'],
      scheduleLabel: `1 member · ${schedule.trim() || 'Weekly gathering'}`,
      meetupLocation:
        meetupLocation.trim() ||
        (locationMode === 'online' ? 'Video Room' : 'East Portland'),
    });

    setTitle('');
    setDescription('');
    setError(null);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      id="create-group-dialog"
      aria-labelledby="create-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-full max-w-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-0 text-light-on-surface"
    >
      <header className="flex items-center justify-between px-5 py-4 border-b border-light-outline-variant">
        <h2
          id="create-modal-title"
          className="font-headline text-headline-md text-light-on-surface"
        >
          Start a Circle or Meetup
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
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
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="new-group-name"
              className="text-label-md text-light-on-surface"
            >
              Circle or meetup title
            </label>
            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
              {title.length}/{INPUT_LIMITS.groupTitleMax}
            </span>
          </div>
          <input
            id="new-group-name"
            type="text"
            maxLength={INPUT_LIMITS.groupTitleMax}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError(null);
            }}
            placeholder="e.g., Saturday Morning Pour-Over & Sketch"
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="new-group-mode"
              className="text-label-md text-light-on-surface"
            >
              Mode
            </label>
            <select
              id="new-group-mode"
              value={locationMode}
              onChange={(e) => setLocationMode(e.target.value as LocationMode)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
            >
              <option value="local">Local</option>
              <option value="online">Online</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="new-group-category"
              className="text-label-md text-light-on-surface"
            >
              Category
            </label>
            <select
              id="new-group-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as LookingForOption)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
            >
              {LOOKING_FOR_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="new-group-city"
              className="text-label-md text-light-on-surface"
            >
              City
            </label>
            <input
              id="new-group-city"
              type="text"
              disabled={locationMode === 'online'}
              value={locationMode === 'online' ? 'Remote' : city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md disabled:opacity-60 focus:border-light-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-label-md text-light-on-surface">
            Interest tags (pick 1–4)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {availableTopics.map((t) => {
              const active = selectedTags.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTag(t)}
                  className={`px-2.5 py-1 rounded-full border text-label-md cursor-pointer ${
                    active
                      ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="new-group-schedule"
              className="text-label-md text-light-on-surface"
            >
              Schedule
            </label>
            <input
              id="new-group-schedule"
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="new-group-location"
              className="text-label-md text-light-on-surface"
            >
              Meeting spot or link note
            </label>
            <input
              id="new-group-location"
              type="text"
              value={meetupLocation}
              onChange={(e) => setMeetupLocation(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="new-group-description"
              className="text-label-md text-light-on-surface"
            >
              What makes this circle cozy &amp; clear?
            </label>
            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
              {description.length}/{INPUT_LIMITS.groupDescMax}
            </span>
          </div>
          <textarea
            id="new-group-description"
            rows={3}
            maxLength={INPUT_LIMITS.groupDescMax}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setError(null);
            }}
            placeholder="Share the pace, who it’s for, and what to bring..."
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
          />
        </div>

        {error && (
          <p className="text-body-sm text-light-error" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container cursor-pointer"
          >
            Publish Circle
          </button>
        </div>
      </form>
    </dialog>
  );
}
