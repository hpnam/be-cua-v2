import { useState } from 'react';
import {
  BookOpen,
  Calculator,
  Check,
  Copy,
  Globe,
  Palette,
  RefreshCcw,
  Sparkles,
  UserCog,
} from 'lucide-react';
import { MASCOTS, PACE_META, STUDY_DESK_IMAGE, SUBJECT_META, THEMES } from '../data/assets';
import { getCurriculumForGrade } from '../data/curriculum';
import { ChildProfile, SubjectId } from '../types/game';
import { playTap } from '../utils/audio';

interface ParentAndDesignViewProps {
  profile: ChildProfile;
  onEditProfile: () => void;
  onResetDemo: () => void;
  onJumpWeek: (week: number) => void;
  onToggleUnlockAll: () => void;
}

export function ParentAndDesignView({
  profile,
  onEditProfile,
  onResetDemo,
  onJumpWeek,
  onToggleUnlockAll,
}: ParentAndDesignViewProps) {
  const [deskError, setDeskError] = useState(false);
  const [copiedPraise, setCopiedPraise] = useState(false);

  const mascot = MASCOTS[profile.mascotId];
  const theme = THEMES[profile.themeId];
  const pace = PACE_META[profile.pace];
  const currentWeekInfo = getCurriculumForGrade(profile.grade).find(
    (w) => w.week === profile.currentWeek
  );

  const subjectRows = (['vietnamese', 'math', 'english'] as SubjectId[]).map((id) => {
    const meta = SUBJECT_META[id];
    const stats = profile.subjectStats[id];
    const pct = stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;
    return { id, meta, stats, pct };
  });

  const weakestSubject = [...subjectRows]
    .filter((r) => r.stats.answered > 0)
    .sort((a, b) => a.pct - b.pct)[0];

  const praiseText = `Hôm nay ${profile.name} giữ chuỗi ${profile.streakDays} ngày học cùng ${mascot.name}, đạt ${profile.totalStars} sao ở Tuần ${profile.currentWeek}/35. ${
    weakestSubject
      ? `Cuối tuần ôn nhẹ thêm môn ${weakestSubject.meta.name} nhé!`
      : 'Cả nhà khen bé chăm ngoan!'
  }`;

  const handleCopyPraise = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(praiseText).catch(() => {});
    }
    setCopiedPraise(true);
    playTap();
    setTimeout(() => setCopiedPraise(false), 2000);
  };

  return (
    <div className="flex-1 min-h-0 max-w-[1360px] w-full mx-auto px-4 sm:px-5 py-3 sm:py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch lg:h-full">
      {/* LEFT (7 cols): Personalized Design Blueprint */}
      <section className="lg:col-span-7 bg-white border border-[var(--theme-line)] rounded-3xl p-4 flex flex-col justify-between gap-3 min-h-0">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--theme-line)] shrink-0">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[var(--theme-accent)]">
              Ý tưởng thiết kế cá nhân hoá đang áp dụng
            </p>
            <h1 className="font-display text-lg sm:text-xl font-bold text-[var(--theme-ink)] leading-snug">
              Hồ sơ riêng của bé {profile.name} (Lớp 1)
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              playTap();
              onEditProfile();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-white font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--theme-accent)' }}
          >
            <UserCog className="w-4 h-4" />
            <span>Chỉnh hồ sơ</span>
          </button>
        </div>

        {/* Desk visual banner — flexible height so it never pushes pillars out */}
        <div className="rounded-2xl overflow-hidden border border-[var(--theme-line)] bg-[#f3ede2] flex-1 min-h-[120px] max-h-[210px]">
          {!deskError ? (
            <img
              src={STUDY_DESK_IMAGE}
              alt="Bàn học gỗ ngập nắng với vở vẽ, khối đếm gỗ, quả địa cầu và hoa sen"
              referrerPolicy="no-referrer"
              onError={() => setDeskError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-4">
              <p className="font-display text-lg font-bold text-amber-900">Bản thiết kế cá nhân hoá</p>
            </div>
          )}
        </div>

        {/* 4 Design Pillars in compact 2x2 grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs shrink-0">
          <div className="p-3 rounded-2xl bg-[#faf9f5] border border-[var(--theme-line)] space-y-1">
            <p className="font-semibold text-[var(--theme-ink)] flex items-center gap-1.5">
              <Palette className="w-4 h-4 shrink-0" style={{ color: theme.accentHex }} />
              01. Chủ đề màu {theme.name}
            </p>
            <p className="text-[var(--theme-muted)] leading-snug">{theme.description}</p>
          </div>

          <div className="p-3 rounded-2xl bg-[#faf9f5] border border-[var(--theme-line)] space-y-1">
            <p className="font-semibold text-[var(--theme-ink)] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0 text-amber-600" />
              02. Bạn đồng hành {mascot.name}
            </p>
            <p className="text-[var(--theme-muted)] leading-snug">
              Gọi đúng tên “{profile.name}” khi khen và gợi ý.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-[#faf9f5] border border-[var(--theme-line)] space-y-1">
            <p className="font-semibold text-[var(--theme-ink)] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 shrink-0 text-emerald-700" />
              03. Nhịp học {pace.label} ({pace.questionCount} câu)
            </p>
            <p className="text-[var(--theme-muted)] leading-snug">
              Không đếm giờ ngược để bé học nhẹ nhàng mỗi tối.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-[#faf9f5] border border-[var(--theme-line)] space-y-1">
            <p className="font-semibold text-[var(--theme-ink)] flex items-center gap-1.5">
              <Calculator className="w-4 h-4 shrink-0 text-sky-700" />
              04. Ôn lặp thông minh theo sách
            </p>
            <p className="text-[var(--theme-muted)] leading-snug">
              Tự lưu câu nhầm nhẹ để bé nhớ chắc hơn hôm sau.
            </p>
          </div>
        </div>
      </section>

      {/* RIGHT (5 cols): Subject Progress + Week Slider + Activity + Praise Note */}
      <section className="lg:col-span-5 flex flex-col gap-2.5 min-h-0">
        <div className="bg-white border border-[var(--theme-line)] rounded-3xl p-3.5 space-y-2.5 shrink-0">
          <h2 className="font-display text-base sm:text-lg font-bold text-[var(--theme-ink)] pb-1.5 border-b border-[var(--theme-line)]">
            Tiến độ 3 môn & Tuần học
          </h2>

          <div className="space-y-2.5">
            {subjectRows.map(({ id, meta, stats, pct }) => (
              <div key={id} className="space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-semibold text-[var(--theme-ink)] flex items-center gap-1.5">
                    {id === 'vietnamese' && <BookOpen className="w-3.5 h-3.5 shrink-0" style={{ color: meta.colorHex }} />}
                    {id === 'math' && <Calculator className="w-3.5 h-3.5 shrink-0" style={{ color: meta.colorHex }} />}
                    {id === 'english' && <Globe className="w-3.5 h-3.5 shrink-0" style={{ color: meta.colorHex }} />}
                    {meta.name}
                  </span>
                  <span className="text-xs text-[var(--theme-muted)] tabular-nums">
                    {stats.correct}/{stats.answered} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#f0ede6] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: meta.colorHex }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[var(--theme-line)] space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[var(--theme-muted)] whitespace-nowrap">
                Tuần học:
              </span>
              <input
                type="range"
                min={1}
                max={35}
                value={profile.currentWeek}
                aria-label="Tuần học hiện tại"
                onChange={(e) => onJumpWeek(Number(e.target.value))}
                className="flex-1 min-w-0 accent-[var(--theme-accent)] cursor-pointer"
              />
              <span className="text-xs font-bold text-[var(--theme-ink)] tabular-nums whitespace-nowrap">
                {profile.currentWeek}/35
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-xs text-[var(--theme-muted)]">
                Chế độ mở khoá vòng chơi:
              </span>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onToggleUnlockAll();
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  profile.unlockAllForParent
                    ? 'bg-amber-50 border-amber-400 text-amber-900'
                    : 'bg-[var(--theme-accent-soft)] border-[var(--theme-accent-border)] text-[var(--theme-accent)]'
                }`}
              >
                {profile.unlockAllForParent ? 'Mở tạm tất cả vòng' : 'Chơi lần lượt từng vòng'}
              </button>
            </div>

            {currentWeekInfo && (
              <div className="rounded-xl bg-[#faf9f5] border border-[var(--theme-line)] px-3 py-2 text-[11px] leading-snug space-y-0.5">
                <p className="font-semibold text-[var(--theme-ink)]">
                  Vòng {currentWeekInfo.week}: {currentWeekInfo.title}
                </p>
                <p className="text-[var(--theme-muted)]">
                  <span className="font-semibold text-rose-700">TV:</span> {currentWeekInfo.vietnameseTopic}
                </p>
                <p className="text-[var(--theme-muted)]">
                  <span className="font-semibold text-sky-700">Toán:</span> {currentWeekInfo.mathTopic}
                </p>
                <p className="text-[var(--theme-muted)]">
                  <span className="font-semibold text-emerald-700">TA:</span> {currentWeekInfo.englishTopic}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-[var(--theme-line)] rounded-3xl p-3.5 flex-1 min-h-0 flex flex-col justify-between gap-2.5">
          <div className="space-y-1">
            <h2 className="font-display text-base sm:text-lg font-bold text-[var(--theme-ink)]">
              Nhật ký học gần đây
            </h2>
            <div className="flex items-end justify-between gap-2 h-16 pt-1">
              {profile.recentActivity.slice(-7).map((day) => {
                const heightPct = Math.min(100, Math.max(14, day.questionsAnswered * 9));
                const shortDate = day.date.slice(5).replace('-', '/');
                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
                    <span className="text-[10px] font-semibold text-[var(--theme-muted)] tabular-nums">
                      {day.questionsAnswered}
                    </span>
                    <div
                      className="w-full max-w-[30px] rounded-t-lg transition-all"
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor:
                          day.questionsAnswered > 0 ? 'var(--theme-accent)' : '#e6e3db',
                      }}
                    />
                    <span className="text-[10px] text-[var(--theme-muted)] tabular-nums">
                      {shortDate}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[var(--theme-accent-soft)] border border-[var(--theme-accent-border)] rounded-2xl p-3 space-y-2">
            <p className="text-xs text-[var(--theme-ink)] leading-snug">{praiseText}</p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyPraise}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[var(--theme-accent-border)] text-xs font-semibold text-[var(--theme-accent)] cursor-pointer"
              >
                {copiedPraise ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPraise ? 'Đã chép' : 'Chép lời khen'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onResetDemo();
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--theme-muted)] hover:text-rose-700 cursor-pointer"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                <span>Đặt lại mẫu</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
