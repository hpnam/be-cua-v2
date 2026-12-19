import { BookOpen, Calculator, Globe, Play, RotateCcw } from 'lucide-react';
import { SUBJECT_META } from '../data/assets';
import { ChildProfile, SubjectId } from '../types/game';
import { playTap } from '../utils/audio';
import { MascotBadge } from './MascotBadge';

interface PracticeHubProps {
  profile: ChildProfile;
  onStartDaily: () => void;
  onStartSubject: (subject: SubjectId, week: number) => void;
  onStartReview: () => void;
}

export function PracticeHub({
  profile,
  onStartDaily,
  onStartSubject,
  onStartReview,
}: PracticeHubProps) {
  const subjects: Array<{ id: SubjectId; Icon: typeof BookOpen; shortDesc: string }> = [
    { id: 'vietnamese', Icon: BookOpen, shortDesc: 'Đọc & Ghép chữ' },
    { id: 'math', Icon: Calculator, shortDesc: 'Đếm & Tính nhẩm' },
    { id: 'english', Icon: Globe, shortDesc: 'Nghe & Nối từ' },
  ];

  return (
    <div className="flex-1 min-h-0 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-4 flex flex-col gap-4 lg:h-full">
      {/* Top Giant Mixed Quest Button */}
      <button
        type="button"
        onClick={() => {
          playTap();
          onStartDaily();
        }}
        className="w-full bg-white border-2 border-[var(--theme-accent)] rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer transition-transform active:scale-[0.99] hover:bg-[var(--theme-accent-soft)] shrink-0 text-left"
      >
        <div className="flex items-center gap-4">
          <MascotBadge
            mascotId={profile.mascotId}
            accessoryId={profile.equippedAccessoryId}
            size="lg"
          />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--theme-ink)] leading-tight">
              Bài học hôm nay
            </h1>
            <p className="text-sm sm:text-base font-medium text-[var(--theme-muted)] mt-0.5">
              Tuần {profile.currentWeek} · Trộn 3 môn thật vui
            </p>
          </div>
        </div>

        <span
          className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl text-white font-display font-bold text-xl whitespace-nowrap shrink-0"
          style={{ backgroundColor: 'var(--theme-accent)' }}
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Chơi ngay</span>
        </span>
      </button>

      {/* 3 Giant Visual Subject Tiles (Whole card is tappable!) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1 min-h-0">
        {subjects.map(({ id, Icon, shortDesc }) => {
          const sm = SUBJECT_META[id];
          const stat = profile.subjectStats[id];
          const pct = stat.answered > 0 ? Math.round((stat.correct / stat.answered) * 100) : 0;

          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                playTap();
                onStartSubject(id, profile.currentWeek);
              }}
              className="rounded-3xl border-2 bg-white p-6 flex flex-col items-center justify-center gap-4 text-center cursor-pointer transition-transform active:scale-[0.97] hover:shadow-md min-h-[210px]"
              style={{ borderColor: sm.colorHex }}
            >
              <span
                className="w-20 h-20 rounded-3xl flex items-center justify-center"
                style={{ backgroundColor: sm.softBg, color: sm.colorHex }}
              >
                <Icon className="w-10 h-10" />
              </span>

              <div>
                <h2 className="font-display text-3xl font-extrabold text-[var(--theme-ink)] leading-tight">
                  {sm.name}
                </h2>
                <p className="text-sm font-medium text-[var(--theme-muted)] mt-1">{shortDesc}</p>
              </div>

              {/* Visual Mastery Progress Bar */}
              <div className="w-full max-w-[180px] space-y-1">
                <div className="h-3 rounded-full bg-[#f0ede6] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${Math.max(stat.answered > 0 ? pct : 0, 0)}%`, backgroundColor: sm.colorHex }}
                  />
                </div>
                <p className="text-xs font-bold tabular-nums" style={{ color: sm.colorHex }}>
                  {stat.answered > 0 ? `${pct}%` : 'Bắt đầu'}
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Simple Optional Review Strip (only prominent when there are weak items) */}
      {profile.weakQueue.length > 0 && (
        <button
          type="button"
          onClick={() => {
            playTap();
            onStartReview();
          }}
          className="w-full shrink-0 rounded-2xl bg-[var(--theme-accent-soft)] border border-[var(--theme-accent-border)] px-5 py-3.5 flex items-center justify-between gap-3 cursor-pointer hover:shadow-xs"
        >
          <span className="inline-flex items-center gap-3 font-display text-lg font-bold text-[var(--theme-ink)]">
            <RotateCcw className="w-5 h-5 text-[var(--theme-accent)] shrink-0" />
            <span>Ôn lại {profile.weakQueue.length} câu bé hay nhầm</span>
          </span>
          <span className="text-sm font-bold text-[var(--theme-accent)] whitespace-nowrap">
            Chơi ngay →
          </span>
        </button>
      )}
    </div>
  );
}
