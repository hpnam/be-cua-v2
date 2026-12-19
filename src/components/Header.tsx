import { AppView, ChildProfile } from '../types/game';
import { playTap } from '../utils/audio';

interface HeaderProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  activeProfile: ChildProfile;
  onOpenProfiles: () => void;
  inSession?: boolean;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'roadmap', label: 'Bản đồ' },
  { id: 'practice', label: 'Luyện chơi' },
  { id: 'garden', label: 'Vườn quà' },
  { id: 'parent', label: 'Ba mẹ' },
];

export function Header({
  activeView,
  onChangeView,
  activeProfile,
  onOpenProfiles,
  inSession = false,
}: HeaderProps) {
  return (
    <header className="shrink-0 z-30 bg-[var(--theme-canvas)]/95 backdrop-blur-md border-b border-[var(--theme-line)]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-6">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => {
            playTap();
            onChangeView('roadmap');
          }}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--theme-ink)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--theme-accent)]"
        >
          Vịnh Bé Cua
        </button>

        {/* Zone 2: 4 short kid-friendly nav links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden sm:flex items-center gap-6 md:gap-8 text-[15px] font-semibold"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = !inSession && activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playTap();
                  onChangeView(item.id);
                }}
                className={`relative py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--theme-accent)] ${
                  isActive
                    ? 'text-[var(--theme-accent)]'
                    : 'text-[var(--theme-muted)] hover:text-[var(--theme-ink)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="block absolute left-0 right-0 bottom-0 h-1 rounded-full"
                    style={{ backgroundColor: 'var(--theme-accent)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Active child switcher */}
        <button
          type="button"
          onClick={() => {
            playTap();
            onOpenProfiles();
          }}
          className="px-4 py-2 text-xs sm:text-sm font-bold text-white rounded-2xl transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer truncate max-w-[165px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
          style={{ backgroundColor: 'var(--theme-accent)' }}
        >
          {activeProfile.name.startsWith('Bé ') ? activeProfile.name : `Bé ${activeProfile.name}`}
        </button>
      </div>

      {/* Compact mobile nav row */}
      <nav
        aria-label="Điều hướng di động"
        className="sm:hidden flex items-center justify-around border-t border-[var(--theme-line)] px-2 py-1 text-xs font-semibold"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = !inSession && activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playTap();
                onChangeView(item.id);
              }}
              className={`px-2 py-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-[var(--theme-accent)]' : 'text-[var(--theme-muted)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
