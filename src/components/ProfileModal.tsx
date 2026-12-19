import { useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { MASCOT_LIST, PACE_META, SUBJECT_META, THEME_LIST } from '../data/assets';
import {
  ChildProfile,
  DailyPace,
  MascotId,
  SubjectId,
  ThemeId,
} from '../types/game';
import { playTap } from '../utils/audio';
import { MascotBadge } from './MascotBadge';

interface ProfileModalProps {
  profiles: ChildProfile[];
  activeId: string;
  initialMode?: 'switch' | 'edit' | 'create';
  onSelect: (id: string) => void;
  onSaveProfile: (profile: ChildProfile) => void;
  onDeleteProfile: (id: string) => void;
  onClose: () => void;
}

export function ProfileModal({
  profiles,
  activeId,
  initialMode = 'switch',
  onSelect,
  onSaveProfile,
  onDeleteProfile,
  onClose,
}: ProfileModalProps) {
  const activeProfile = profiles.find((p) => p.id === activeId) ?? profiles[0];
  const [mode, setMode] = useState<'switch' | 'edit' | 'create'>(initialMode);

  const [name, setName] = useState(initialMode === 'create' ? '' : activeProfile.name);
  const [nickname, setNickname] = useState(initialMode === 'create' ? '' : activeProfile.nickname);
  const [mascotId, setMascotId] = useState<MascotId>(
    initialMode === 'create' ? 'sao_dao' : activeProfile.mascotId
  );
  const [themeId, setThemeId] = useState<ThemeId>(
    initialMode === 'create' ? 'lagoon' : activeProfile.themeId
  );
  const [pace, setPace] = useState<DailyPace>(initialMode === 'create' ? 'gentle' : activeProfile.pace);
  const [currentWeek, setCurrentWeek] = useState<number>(
    initialMode === 'create' ? 1 : activeProfile.currentWeek
  );
  const [favoriteSubject, setFavoriteSubject] = useState<SubjectId>(
    initialMode === 'create' ? 'vietnamese' : activeProfile.favoriteSubject
  );
  const [goalNote, setGoalNote] = useState(initialMode === 'create' ? '' : activeProfile.goalNote);

  const openEditor = (target: ChildProfile) => {
    setName(target.name);
    setNickname(target.nickname);
    setMascotId(target.mascotId);
    setThemeId(target.themeId);
    setPace(target.pace);
    setCurrentWeek(target.currentWeek);
    setFavoriteSubject(target.favoriteSubject);
    setGoalNote(target.goalNote);
    setMode('edit');
  };

  const openCreate = () => {
    setName('');
    setNickname('');
    setMascotId('sao_dao');
    setThemeId('sun');
    setPace('gentle');
    setCurrentWeek(1);
    setFavoriteSubject('vietnamese');
    setGoalNote('Học vui mỗi ngày 5–10 phút, giữ niềm yêu thích khám phá.');
    setMode('create');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || 'Bé ngoan';
    playTap();
    if (mode === 'create') {
      const created: ChildProfile = {
        id: `child_${Date.now()}`,
        name: cleanName,
        nickname: nickname.trim(),
        grade: 1,
        mascotId,
        themeId,
        pace,
        currentWeek,
        favoriteSubject,
        goalNote: goalNote.trim(),
        totalStars: 0,
        suns: 10,
        streakDays: 0,
        lastPlayedDate: null,
        todayCompleted: false,
        equippedAccessoryId: 'non_la',
        ownedAccessoryIds: ['non_la'],
        unlockedStickerIds: [],
        weekProgress: {},
        subjectStats: {
          vietnamese: { answered: 0, correct: 0 },
          math: { answered: 0, correct: 0 },
          english: { answered: 0, correct: 0 },
        },
        weakQueue: [],
        recentActivity: [],
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onSaveProfile(created);
      onClose();
    } else {
      onSaveProfile({
        ...activeProfile,
        name: cleanName,
        nickname: nickname.trim(),
        grade: 1,
        mascotId,
        themeId,
        pace,
        currentWeek,
        favoriteSubject,
        goalNote: goalNote.trim(),
      });
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Hồ sơ cá nhân hoá cho từng bé"
    >
      <div className="bg-white border border-[var(--theme-line)] rounded-3xl w-full max-w-2xl max-h-[90dvh] overflow-y-auto p-5 sm:p-7 space-y-5 animate-gentle-pop my-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--theme-line)]">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--theme-ink)]">
              {mode === 'switch'
                ? 'Chọn bé đang học'
                : mode === 'create'
                  ? 'Tạo hồ sơ bé mới'
                  : `Cá nhân hoá cho bé ${activeProfile.name}`}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--theme-muted)] mt-0.5">
              Mỗi bé có bạn đồng hành, màu sắc và tiến độ 35 tuần Lớp 1 riêng.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-9 h-9 rounded-xl border border-[var(--theme-line)] flex items-center justify-center text-[var(--theme-muted)] hover:text-[var(--theme-ink)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode === 'switch' ? (
          <div className="space-y-4">
            <div className="space-y-3">
              {profiles.map((p) => {
                const isActive = p.id === activeId;
                return (
                  <div
                    key={p.id}
                    className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-4 transition-colors ${
                      isActive
                        ? 'border-[var(--theme-accent)] bg-[var(--theme-accent-soft)]'
                        : 'border-[var(--theme-line)] bg-[#faf9f5]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        onSelect(p.id);
                        onClose();
                      }}
                      className="flex items-center gap-4 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <MascotBadge
                        mascotId={p.mascotId}
                        accessoryId={p.equippedAccessoryId}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-lg font-bold text-[var(--theme-ink)] truncate">
                          {p.name.startsWith('Bé ') ? p.name : `Bé ${p.name}`}{' '}
                          {p.nickname && p.nickname !== `Bé ${p.name}` && p.nickname !== p.name ? `(${p.nickname})` : ''}
                        </p>
                        <p className="text-xs text-[var(--theme-muted)] tabular-nums">
                          Lớp {p.grade} · Tuần {p.currentWeek}/35 · {p.totalStars} sao
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          playTap();
                          onSelect(p.id);
                          openEditor(p);
                        }}
                        className="px-3 py-1.5 rounded-xl border border-[var(--theme-line)] bg-white text-xs font-semibold text-[var(--theme-ink)] hover:border-[#c9c4b8] cursor-pointer"
                      >
                        Tuỳ chỉnh
                      </button>
                      {isActive && (
                        <span className="w-7 h-7 rounded-full bg-[var(--theme-accent)] text-white flex items-center justify-center">
                          <Check className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                playTap();
                openCreate();
              }}
              className="w-full py-3.5 px-5 rounded-2xl border-2 border-dashed border-[#c9c4b8] text-sm font-semibold text-[var(--theme-ink)] hover:bg-[#faf9f5] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm hồ sơ bé mới</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 block">
                <span className="text-xs font-semibold text-[var(--theme-ink)]">Tên bé</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Bảo Nam"
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--theme-line)] bg-[#faf9f5] text-sm focus:outline-none focus:border-[var(--theme-accent)]"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-semibold text-[var(--theme-ink)]">
                  Tên gọi thân mật (tuỳ chọn)
                </span>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Ví dụ: Bắp, Mít, Sóc..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--theme-line)] bg-[#faf9f5] text-sm focus:outline-none focus:border-[var(--theme-accent)]"
                />
              </label>
            </div>

            {/* Grade & Current Week */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[var(--theme-ink)]">
                  Chương trình học
                </span>
                <div className="py-2.5 px-3.5 rounded-xl border border-[var(--theme-accent-border)] bg-[var(--theme-accent-soft)] text-sm font-semibold text-[var(--theme-accent)]">
                  Lớp 1 · Kết nối tri thức
                </div>
              </div>

              <label className="space-y-1.5 block">
                <span className="text-xs font-semibold text-[var(--theme-ink)]">
                  Tuần đang học: Tuần {currentWeek}/35
                </span>
                <input
                  type="range"
                  min={1}
                  max={35}
                  value={currentWeek}
                  onChange={(e) => setCurrentWeek(Number(e.target.value))}
                  className="w-full mt-2 accent-[var(--theme-accent)] cursor-pointer"
                />
              </label>
            </div>

            {/* Pick Mascot */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[var(--theme-ink)]">
                Chọn bạn đồng hành riêng cho bé
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {MASCOT_LIST.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      playTap();
                      setMascotId(m.id);
                    }}
                    className={`p-2.5 rounded-2xl border-2 flex flex-col items-center gap-1.5 text-center cursor-pointer transition-colors ${
                      mascotId === m.id
                        ? 'border-[var(--theme-accent)] bg-[var(--theme-accent-soft)]'
                        : 'border-[var(--theme-line)] bg-white'
                    }`}
                  >
                    <MascotBadge mascotId={m.id} size="md" />
                    <span className="text-xs font-bold text-[var(--theme-ink)] leading-tight">{m.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Pick Theme Palette */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[var(--theme-ink)]">
                Màu sắc không gian học yêu thích
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {THEME_LIST.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`p-2.5 rounded-xl border-2 flex items-center gap-2.5 cursor-pointer ${
                      themeId === t.id
                        ? 'border-[var(--theme-accent)] bg-[var(--theme-accent-soft)]'
                        : 'border-[var(--theme-line)] bg-white'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full shrink-0 ${t.swatchClass}`} />
                    <span className="text-xs font-semibold text-[var(--theme-ink)]">{t.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Pace & Favorite Subject */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[var(--theme-ink)]">Nhịp học mỗi ngày</span>
                <div className="flex items-center gap-1.5">
                  {(['gentle', 'balanced', 'challenge'] as DailyPace[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPace(p)}
                      className={`flex-1 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        pace === p
                          ? 'bg-[var(--theme-accent)] text-white border-[var(--theme-accent)]'
                          : 'bg-white border-[var(--theme-line)] text-[var(--theme-ink)]'
                      }`}
                    >
                      {PACE_META[p].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[var(--theme-ink)]">Môn bé thích nhất</span>
                <div className="flex items-center gap-1.5">
                  {(['vietnamese', 'math', 'english'] as SubjectId[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setFavoriteSubject(s)}
                      className={`flex-1 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        favoriteSubject === s
                          ? 'bg-[var(--theme-accent)] text-white border-[var(--theme-accent)]'
                          : 'bg-white border-[var(--theme-line)] text-[var(--theme-ink)]'
                      }`}
                    >
                      {SUBJECT_META[s].shortName}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-[var(--theme-ink)]">
                Lời nhắn hoặc mục tiêu riêng của ba mẹ cho bé
              </span>
              <input
                type="text"
                value={goalNote}
                onChange={(e) => setGoalNote(e.target.value)}
                placeholder="Ví dụ: Học vui mỗi tối sau bữa cơm, không vội vàng."
                className="w-full px-4 py-2.5 rounded-xl border border-[var(--theme-line)] bg-[#faf9f5] text-sm focus:outline-none focus:border-[var(--theme-accent)]"
              />
            </label>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[var(--theme-line)]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMode('switch')}
                  className="text-xs font-semibold text-[var(--theme-muted)] hover:text-[var(--theme-ink)] cursor-pointer"
                >
                  ← Quay lại danh sách
                </button>
                {mode === 'edit' && profiles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteProfile(activeProfile.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xoá
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl text-white font-semibold text-sm cursor-pointer"
                style={{ backgroundColor: 'var(--theme-accent)' }}
              >
                {mode === 'create' ? 'Tạo hồ sơ & bắt đầu' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
