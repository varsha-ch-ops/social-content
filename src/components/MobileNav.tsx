import { ActiveView } from '../types';

interface MobileNavProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
}

export function MobileNav({ activeView, onNavigate }: MobileNavProps) {
  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant grid grid-cols-4 h-16"
      aria-label="Mobile navigation"
    >
      <button
        type="button"
        onClick={() => onNavigate('discover')}
        aria-current={activeView === 'discover' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
          activeView === 'discover'
            ? 'text-light-primary'
            : 'text-light-on-surface-variant'
        }`}
      >
        <span
          className={`material-symbols-outlined text-[20px] ${
            activeView === 'discover' ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          explore
        </span>
        <span className="text-label-sm">Discover</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('groups')}
        aria-current={activeView === 'groups' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
          activeView === 'groups'
            ? 'text-light-primary'
            : 'text-light-on-surface-variant'
        }`}
      >
        <span
          className={`material-symbols-outlined text-[20px] ${
            activeView === 'groups' ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          groups
        </span>
        <span className="text-label-sm">Groups</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('messages')}
        aria-current={activeView === 'messages' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
          activeView === 'messages'
            ? 'text-light-primary'
            : 'text-light-on-surface-variant'
        }`}
      >
        <span
          className={`material-symbols-outlined text-[20px] ${
            activeView === 'messages' ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          chat_bubble_outline
        </span>
        <span className="text-label-sm">Messages</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('profile')}
        aria-current={activeView === 'profile' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
          activeView === 'profile'
            ? 'text-light-primary'
            : 'text-light-on-surface-variant'
        }`}
      >
        <span
          className={`material-symbols-outlined text-[20px] ${
            activeView === 'profile' ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          person
        </span>
        <span className="text-label-sm">Profile</span>
      </button>
    </nav>
  );
}
