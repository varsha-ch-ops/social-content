import { MatchBreakdown, User } from '../types';
import { ResilientImage } from './ResilientImage';

export interface SuggestedPeerMatch {
  user: User;
  match: MatchBreakdown;
}

interface RightRailProps {
  suggestedMatches: SuggestedPeerMatch[];
  onOpenPeerProfile: (userId: string) => void;
  onOpenDmDrawer: (peer: User, overridePrompt?: string) => void;
}

export function RightRail({
  suggestedMatches,
  onOpenPeerProfile,
  onOpenDmDrawer,
}: RightRailProps) {
  return (
    <aside
      className="flex flex-col gap-gutter-md xl:sticky xl:top-20"
      aria-label="Suggested matches and icebreakers"
    >
      {/* Suggested Matches Based on Overlap */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
        <header className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Suggested Matches
          </h2>
          <span className="font-mono text-mono-md text-light-primary">
            By overlap
          </span>
        </header>

        <div className="flex flex-col gap-4 divide-y divide-light-outline-variant">
          {suggestedMatches.slice(0, 3).map(({ user: peer, match }, idx) => (
            <div
              key={peer.id}
              className={`flex flex-col gap-2.5 ${idx > 0 ? 'pt-4' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenPeerProfile(peer.id)}
                  className="flex items-center gap-2.5 group text-left cursor-pointer min-w-0"
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-light-outline-variant shrink-0">
                    <ResilientImage
                      src={peer.avatar}
                      alt={peer.name}
                      fallbackLabel={peer.name}
                      variant="avatar"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-title-md text-light-on-surface group-hover:text-light-primary transition-colors truncate">
                      {peer.name}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                      {match.sharedTags.length} shared · {match.score}% match
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDmDrawer(peer)}
                  className="px-2.5 py-1 rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-secondary-container transition-colors duration-state-change shrink-0 cursor-pointer"
                >
                  Say Hi
                </button>
              </div>

              <div className="flex flex-wrap gap-1">
                {peer.interestTags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className={`px-2 py-0.5 rounded-full text-label-sm ${
                      match.sharedTags.includes(tag)
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <p className="text-body-sm text-light-on-surface-variant italic line-clamp-2">
                “{peer.connectionIntent}”
              </p>
            </div>
          ))}

          {suggestedMatches.length === 0 && (
            <p className="text-body-sm text-light-on-surface-variant">
              No suggested peers available right now.
            </p>
          )}
        </div>
      </section>

      {/* Starter Prompts / Icebreakers Card */}
      {suggestedMatches.length > 0 && (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
          <header className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-[18px] text-light-primary"
              aria-hidden="true"
            >
              waving_hand
            </span>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Starter Prompts
            </h2>
          </header>
          <p className="text-body-sm text-light-on-surface-variant">
            Skip the blank-page anxiety—tap a prompt to start a low-pressure
            note.
          </p>
          <div className="flex flex-col gap-2">
            {suggestedMatches.slice(0, 2).map(({ user: peer, match }) => {
              const prompt =
                match.sharedTags.length > 0
                  ? `Hey ${peer.name.split(' ')[0]}! Noticed we share ${match.sharedTags[0]}—what have you been exploring lately?`
                  : peer.icebreakerPrompt;
              return (
                <button
                  key={peer.id}
                  type="button"
                  onClick={() => onOpenDmDrawer(peer, prompt)}
                  className="text-left p-3 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-body-sm text-light-on-surface transition-colors duration-state-change cursor-pointer"
                >
                  “{prompt}”
                </button>
              );
            })}
          </div>
        </section>
      )}
    </aside>
  );
}
