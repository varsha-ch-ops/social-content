import { useEffect, useRef, useState } from 'react';
import { AVAILABLE_CITIES } from '../data/seedData';
import { ActiveView, User } from '../types';
import { ResilientImage } from './ResilientImage';

interface HeaderProps {
  currentUser: User;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCity: string;
  onCityChange: (city: string) => void;
  onOpenCreateModal: () => void;
  onNavigate: (view: ActiveView) => void;
}

export function Header({
  currentUser,
  searchQuery,
  onSearchChange,
  selectedCity,
  onCityChange,
  onOpenCreateModal,
  onNavigate,
}: HeaderProps) {
  const [locationOpen, setLocationOpen] = useState(false);
  const locationMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        locationMenuRef.current &&
        !locationMenuRef.current.contains(event.target as Node)
      ) {
        setLocationOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded-sm text-left cursor-pointer"
        >
          <span
            className="w-8 h-8 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="12" r="5" />
              <circle cx="15" cy="12" r="5" />
            </svg>
          </span>
          <span className="font-headline text-headline-md text-light-on-surface whitespace-nowrap">
            Commonplace
          </span>
        </button>

        {/* Global Search & City Filter Bar */}
        <div
          ref={locationMenuRef}
          className="hidden md:flex relative items-center flex-1 max-w-xl bg-light-surface-container-low border border-light-outline-variant rounded-full px-3.5 py-1.5 gap-2 focus-within:border-light-primary transition-colors duration-state-change"
        >
          <span
            className="material-symbols-outlined text-[18px] text-light-on-surface-variant shrink-0"
            aria-hidden="true"
          >
            search
          </span>
          <input
            id="global-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              onNavigate('discover');
            }}
            placeholder="Search circles, peers, tags, or meetups..."
            aria-label="Search circles, peers, tags, or meetups"
            className="w-full bg-transparent border-0 p-0 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
          />
          <span
            className="h-4 w-px bg-light-outline-variant shrink-0"
            aria-hidden="true"
          />
          <button
            id="location-filter-btn"
            type="button"
            onClick={() => setLocationOpen((prev) => !prev)}
            aria-expanded={locationOpen}
            aria-haspopup="listbox"
            className="inline-flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-full text-label-md text-light-primary hover:bg-light-surface-container transition-colors duration-state-change whitespace-nowrap cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-[15px]"
              aria-hidden="true"
            >
              location_on
            </span>
            <span id="location-label">{selectedCity}</span>
          </button>

          {locationOpen && (
            <div
              role="listbox"
              aria-label="Choose city filter"
              className="absolute right-0 top-full mt-2 w-56 rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-sm p-1.5 z-40"
            >
              {AVAILABLE_CITIES.map((city) => {
                const active = selectedCity === city;
                return (
                  <button
                    key={city}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onCityChange(city);
                      setLocationOpen(false);
                      onNavigate('discover');
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-sm text-left text-body-md transition-colors duration-state-change cursor-pointer ${
                      active
                        ? 'bg-light-secondary-container text-light-on-secondary-container font-bold'
                        : 'text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span>{city}</span>
                    {active && (
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary"
                        aria-hidden="true"
                      >
                        check
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Actions: Create Circle CTA + Profile Avatar */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            id="open-create-modal-btn"
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              add
            </span>
            <span className="hidden sm:inline">Create Group / Post</span>
            <span className="sm:hidden">Create</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Your profile and connection card"
            className="w-9 h-9 rounded-full overflow-hidden border border-light-outline-variant hover:border-light-primary transition-colors duration-state-change shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
          >
            <ResilientImage
              src={currentUser.avatar}
              alt={currentUser.name}
              fallbackLabel={currentUser.name}
              variant="avatar"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
