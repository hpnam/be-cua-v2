import {
  Award,
  Bird,
  BookOpen,
  Calculator,
  Check,
  Flame,
  Flower2,
  Globe,
  Lamp,
  Lock,
  Music,
  Sprout,
  Sun,
  Trophy,
  Wheat,
} from 'lucide-react';
import { ACCESSORIES, GARDEN_STAGES, MASCOTS, SEASON_META, STICKERS } from '../data/assets';
import { AccessoryItem, ChildProfile, StickerItem } from '../types/game';
import { playCorrect, playTap } from '../utils/audio';
import { AccessoryIcon, MascotBadge } from './MascotBadge';

interface GardenAndStickersProps {
  profile: ChildProfile;
  onBuyOrEquipAccessory: (item: AccessoryItem) => void;
}

function StickerGlyph({ iconKey, className }: { iconKey: StickerItem['iconKey']; className?: string }) {
  switch (iconKey) {
    case 'sprout':
      return <Sprout className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'abacus':
      return <Calculator className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'lotus':
      return <Flower2 className={className} />;
    case 'rice':
      return <Wheat className={className} />;
    case 'lantern':
      return <Lamp className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'bird':
      return <Bird className={className} />;
    default:
      return <Award className={className} />;
  }
}

export function GardenAndStickers({ profile, onBuyOrEquipAccessory }: GardenAndStickersProps) {
  const mascot = MASCOTS[profile.mascotId];
  const stageIdx = GARDEN_STAGES.reduce((acc, s, i) => (profile.totalStars >= s.minStars ? i : acc), 0);
  const currentStage = GARDEN_STAGES[stageIdx];
  const nextStage = GARDEN_STAGES[stageIdx + 1];

  return (
    <div className="flex-1 min-h-0 max-w-[1360px] w-full mx-auto px-4 sm:px-5 py-3.5 flex flex-col gap-3.5 lg:h-full">
      {/* Top Row: Big Sunny Garden + Visual Accessory Shop */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 shrink-0">
        <div className="lg:col-span-6 bg-gradient-to-b from-sky-100 via-[#e8f6fb] to-[#fcefd6] border border-[var(--theme-line)] rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-2 relative overflow-hidden">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-sky-950 leading-tight">
                {currentStage.title}
              </h1>
              <p className="text-xs font-bold text-sky-800 mt-0.5 tabular-nums">
                {profile.totalStars} sao {nextStage ? `· Thêm ${Math.max(0, nextStage.minStars - profile.totalStars)} sao để đẹp hơn` : ''}
              </p>
            </div>
            <MascotBadge
              mascotId={profile.mascotId}
              accessoryId={profile.equippedAccessoryId}
              size="md"
              className="animate-float-slow"
            />
          </div>

          <svg
            viewBox="0 0 600 145"
            className="w-full h-[125px] sm:h-[140px]"
            role="img"
            aria-label={`Vịnh biển của Bé Cua đang ở mức ${currentStage.title}`}
          >
            {/* Warm sun */}
            <circle cx="515" cy="32" r={stageIdx >= 2 ? 23 : 16} fill="#fbbf24" />
            {/* Turquoise ocean horizon */}
            <path d="M0 90 Q150 78 300 90 T600 84 L600 145 L0 145 Z" fill="#38bdf8" />
            <path d="M0 98 Q180 86 360 98 T600 94 L600 145 L0 145 Z" fill="#7dd3fc" opacity="0.65" />
            {/* Golden sandy cove */}
            <path d="M0 116 Q180 98 380 118 T600 112 L600 145 L0 145 Z" fill="#fde68a" />
            <path d="M0 128 Q210 116 420 130 T600 124 L600 145 L0 145 Z" fill="#fcd34d" opacity="0.7" />

            {/* Base pink seashell on shore */}
            <circle cx="290" cy="126" r="10" fill="#fb7185" />
            <circle cx="290" cy="128" r="4" fill="#fef3c7" />

            {/* Stage 1+: Colorful coral branches */}
            {stageIdx >= 1 && (
              <g>
                <path d="M95 122 L95 92 M95 104 L82 94 M95 102 L108 92" stroke="#f43f5e" strokeWidth="6" strokeLinecap="round" fill="none" />
                <path d="M126 126 L126 102 M126 112 L116 104 M126 112 L136 104" stroke="#fb923c" strokeWidth="5" strokeLinecap="round" fill="none" />
              </g>
            )}

            {/* Stage 2+: Cute red paper boat & starfish */}
            {stageIdx >= 2 && (
              <g>
                <path d="M395 88 L435 88 L426 100 L404 100 Z" fill="#ef4444" />
                <path d="M415 88 L415 68 L430 85 Z" fill="#ffffff" />
                <circle cx="205" cy="128" r="8" fill="#f97316" />
                <circle cx="205" cy="128" r="3" fill="#fde047" />
              </g>
            )}

            {/* Stage 3+: Cozy coconut palm tree */}
            {stageIdx >= 3 && (
              <g>
                <path d="M495 124 Q482 88 492 52" stroke="#92400e" strokeWidth="10" strokeLinecap="round" fill="none" />
                <ellipse cx="470" cy="52" rx="22" ry="7" fill="#16a34a" transform="rotate(-18 470 52)" />
                <ellipse cx="514" cy="50" rx="22" ry="7" fill="#15803d" transform="rotate(16 514 50)" />
                <ellipse cx="492" cy="40" rx="18" ry="6" fill="#22c55e" transform="rotate(-5 492 40)" />
              </g>
            )}

            {/* Stage 4+: Glowing golden pearls & festive buoy */}
            {stageIdx >= 4 && (
              <g>
                <circle cx="290" cy="124" r="5" fill="#fef08a" stroke="#eab308" strokeWidth="2" />
                <circle cx="158" cy="124" r="6" fill="#fde047" />
                <circle cx="348" cy="124" r="6" fill="#fde047" />
              </g>
            )}
          </svg>
        </div>

        {/* Simple 2x3 Visual Gift Shop */}
        <div className="lg:col-span-6 bg-white border border-[var(--theme-line)] rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-[var(--theme-ink)]">
              Quà cho {mascot.name}
            </h2>
            <span className="inline-flex items-center gap-1.5 font-display text-lg font-bold text-amber-600 tabular-nums">
              <Sun className="w-5 h-5 text-amber-500" />
              {profile.suns}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {ACCESSORIES.map((item) => {
              const owned = profile.ownedAccessoryIds.includes(item.id);
              const equipped = profile.equippedAccessoryId === item.id;
              const canAfford = profile.suns >= item.cost;

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!owned && !canAfford}
                  onClick={() => {
                    if (owned) playTap();
                    else playCorrect();
                    onBuyOrEquipAccessory(item);
                  }}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center text-center gap-1.5 transition-transform active:scale-95 cursor-pointer ${
                    equipped
                      ? 'bg-emerald-50 border-emerald-500'
                      : owned
                        ? 'bg-[#faf9f5] border-[var(--theme-line)] hover:border-[#c9c4b8]'
                        : canAfford
                          ? 'bg-white border-[var(--theme-accent)]'
                          : 'bg-[#f5f3ee] border-[var(--theme-line)] opacity-55 cursor-not-allowed'
                  }`}
                >
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border border-[var(--theme-line)]"
                    style={{ color: item.badgeColor }}
                  >
                    <AccessoryIcon iconKey={item.iconKey} className="w-5 h-5" />
                  </span>
                  <span
                    className="text-xs font-bold whitespace-nowrap inline-flex items-center gap-1"
                    style={{
                      color: equipped
                        ? '#15803d'
                        : canAfford || owned
                          ? 'var(--theme-accent)'
                          : 'var(--theme-muted)',
                    }}
                  >
                    {equipped ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Đang đeo
                      </>
                    ) : owned ? (
                      'Đeo lên'
                    ) : (
                      <>
                        <Sun className="w-3 h-3 text-amber-500" /> {item.cost}
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Row: Clean Big Icon Sticker Album */}
      <section className="bg-white border border-[var(--theme-line)] rounded-3xl p-4 sm:p-5 flex flex-col gap-3 flex-1 min-h-0">
        <div className="flex items-center justify-between gap-2 shrink-0">
          <h2 className="font-display text-xl font-bold text-[var(--theme-ink)]">
            Nhãn dán của bé
          </h2>
          <span className="font-display text-base font-bold text-[var(--theme-accent)] tabular-nums">
            {profile.unlockedStickerIds.length}/{STICKERS.length}
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 flex-1 min-h-0 content-start lg:overflow-y-auto pr-0.5">
          {STICKERS.map((sticker) => {
            const unlocked = profile.unlockedStickerIds.includes(sticker.id);
            const sm = SEASON_META[sticker.season];

            return (
              <div
                key={sticker.id}
                title={sticker.description}
                className={`p-3 rounded-2xl border-2 flex flex-col items-center text-center justify-center gap-1.5 ${
                  unlocked
                    ? 'bg-[#faf9f5] border-[var(--theme-line)]'
                    : 'bg-[#f5f3ee] border-dashed border-[#d8d3c8] opacity-65'
                }`}
              >
                <span
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={
                    unlocked
                      ? { backgroundColor: sm.softHex, color: sticker.color }
                      : { backgroundColor: '#e7e4dc', color: '#8a857b' }
                  }
                >
                  {unlocked ? (
                    <StickerGlyph iconKey={sticker.iconKey} className="w-6 h-6" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </span>
                <p className="font-display text-xs font-bold text-[var(--theme-ink)] leading-snug">
                  {sticker.name}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
