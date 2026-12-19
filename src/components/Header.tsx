import { useEffect, useRef, useState } from 'react';
import { Check, Maximize2, Minimize2, Music, RefreshCw, VolumeX } from 'lucide-react';
import { AppView, ChildProfile } from '../types/game';
import { playTap } from '../utils/audio';
import {
  BGM_TRACKS,
  BgmSnapshot,
  getBgmSnapshot,
  selectBgmTrack,
  setBgmAutoRotate,
  subscribeBgm,
  toggleBgm,
} from '../utils/bgm';

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  webkitFullscreenEnabled?: boolean;
};

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

function getFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function canUseFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDocument;
  const el = doc.documentElement as FullscreenElement;
  return Boolean(
    doc.fullscreenEnabled ||
      doc.webkitFullscreenEnabled ||
      el.requestFullscreen ||
      el.webkitRequestFullscreen
  );
}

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
  const [bgm, setBgm] = useState<BgmSnapshot>(getBgmSnapshot);
  const [musicMenuOpen, setMusicMenuOpen] = useState(false);
  const musicMenuRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(getFullscreenElement()));
  const [supportsFullscreen] = useState(() => canUseFullscreen());

  useEffect(() => {
    return subscribeBgm((_playing, _enabled, snap) => setBgm(snap));
  }, []);

  useEffect(() => {
    if (!musicMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (musicMenuRef.current && !musicMenuRef.current.contains(e.target as Node)) {
        setMusicMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMusicMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [musicMenuOpen]);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(Boolean(getFullscreenElement()));
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
    };
  }, []);

  const handleToggleFullscreen = async () => {
    playTap();
    const doc = document as FullscreenDocument;
    const root = doc.documentElement as FullscreenElement;
    try {
      if (getFullscreenElement()) {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
      } else {
        if (root.requestFullscreen) await root.requestFullscreen();
        else if (root.webkitRequestFullscreen) await root.webkitRequestFullscreen();
      }
    } catch {
      // Browser/iframe blocked fullscreen request; ignore silently
    }
  };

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

        {/* Zone 3: Background music menu + fullscreen toggle + active child switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative" ref={musicMenuRef}>
            <button
              type="button"
              onClick={() => {
                playTap();
                setMusicMenuOpen((prev) => !prev);
              }}
              aria-expanded={musicMenuOpen}
              aria-haspopup="menu"
              aria-label={bgm.enabled ? 'Chọn nhạc nền học bài' : 'Bật nhạc nền học bài'}
              title={bgm.enabled ? 'Đổi bài hoặc tắt nhạc nền' : 'Bật nhạc nền học bài'}
              className={`w-9 h-9 rounded-2xl border flex items-center justify-center cursor-pointer transition-colors active:scale-95 shrink-0 ${
                bgm.enabled
                  ? 'bg-[var(--theme-accent-soft)] border-[var(--theme-accent-border)] text-[var(--theme-accent)]'
                  : 'bg-white border-[var(--theme-line)] text-[var(--theme-muted)] hover:text-[var(--theme-ink)]'
              }`}
            >
              {bgm.enabled ? <Music className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {musicMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 bg-white border border-[var(--theme-line)] rounded-2xl shadow-xl p-2 z-50 space-y-1.5"
              >
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-xs font-bold text-[var(--theme-ink)]">Nhạc nền học bài</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = toggleBgm();
                      if (next) playTap();
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                      bgm.enabled
                        ? 'bg-[var(--theme-accent)] text-white'
                        : 'bg-[#f1efe9] text-[var(--theme-muted)] hover:text-[var(--theme-ink)]'
                    }`}
                  >
                    {bgm.enabled ? 'Đang bật' : 'Đang tắt'}
                  </button>
                </div>

                <div className="border-t border-[var(--theme-line)] pt-1.5 space-y-1">
                  {BGM_TRACKS.map((track) => {
                    const selected = bgm.trackId === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          playTap();
                          selectBgmTrack(track.id);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left cursor-pointer transition-colors ${
                          selected
                            ? 'bg-[var(--theme-accent-soft)] text-[var(--theme-accent)]'
                            : 'hover:bg-[#f6f4ee] text-[var(--theme-ink)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{track.name}</p>
                          <p className="text-[11px] text-[var(--theme-muted)] truncate">
                            {track.subtitle}
                          </p>
                        </div>
                        {selected && bgm.enabled && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setBgmAutoRotate(!bgm.autoRotate);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 border-t border-[var(--theme-line)] pt-2 text-[11px] font-semibold text-[var(--theme-muted)] hover:text-[var(--theme-ink)] cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5" />
                    Tự đổi bài
                  </span>
                  <span className={bgm.autoRotate ? 'text-[var(--theme-accent)] font-bold' : ''}>
                    {bgm.autoRotate ? 'Bật' : 'Tắt'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {supportsFullscreen && (
            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-pressed={isFullscreen}
              aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Chơi toàn màn hình'}
              title={isFullscreen ? 'Thoát toàn màn hình' : 'Chơi toàn màn hình'}
              className={`w-9 h-9 rounded-2xl border flex items-center justify-center cursor-pointer transition-colors active:scale-95 shrink-0 ${
                isFullscreen
                  ? 'bg-[var(--theme-accent-soft)] border-[var(--theme-accent-border)] text-[var(--theme-accent)]'
                  : 'bg-white border-[var(--theme-line)] text-[var(--theme-muted)] hover:text-[var(--theme-ink)]'
              }`}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenProfiles();
            }}
            className="px-4 py-2 text-xs sm:text-sm font-bold text-white rounded-2xl transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer truncate max-w-[150px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
            style={{ backgroundColor: 'var(--theme-accent)' }}
          >
            {activeProfile.name.startsWith('Bé ') ? activeProfile.name : `Bé ${activeProfile.name}`}
          </button>
        </div>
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
