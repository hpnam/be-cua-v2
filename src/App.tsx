import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Header } from './components/Header';
import { GardenAndStickers } from './components/GardenAndStickers';
import { GameSession } from './components/GameSession';
import { ParentAndDesignView } from './components/ParentAndDesignView';
import { PracticeHub } from './components/PracticeHub';
import { ProfileModal } from './components/ProfileModal';
import { RoadmapView } from './components/RoadmapView';
import { PACE_META, SUBJECT_META } from './data/assets';
import { buildSessionQuestions } from './data/questions';
import {
  AccessoryItem,
  AppView,
  ChildProfile,
  GameSessionConfig,
  GameSessionResult,
  StickerItem,
  SubjectId,
} from './types/game';
import {
  applySessionResult,
  createSeededProfiles,
  isWeekUnlocked,
  loadActiveProfileId,
  loadProfiles,
  saveActiveProfileId,
  saveProfiles,
} from './utils/storage';
import { onMuteChange } from './utils/audio';
import { initBgmAutoStart, setBgmDucking, syncBgmWithMute } from './utils/bgm';
import { stopNarration, subscribeNarrator } from './utils/narrator';

export default function App() {
  const [profiles, setProfiles] = useState<ChildProfile[]>(() => loadProfiles());
  const [activeId, setActiveId] = useState<string>(() => {
    const initial = loadProfiles();
    return loadActiveProfileId(initial);
  });
  const [activeView, setActiveView] = useState<AppView>('roadmap');
  const [session, setSession] = useState<GameSessionConfig | null>(null);
  const [modalMode, setModalMode] = useState<'switch' | 'edit' | 'create' | null>(null);

  const activeProfile = profiles.find((p) => p.id === activeId) ?? profiles[0];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeProfile.themeId);
  }, [activeProfile.themeId]);

  useEffect(() => {
    saveProfiles(profiles);
  }, [profiles]);

  useEffect(() => {
    saveActiveProfileId(activeId);
  }, [activeId]);

  useEffect(() => {
    initBgmAutoStart();
    const unsubMute = onMuteChange(() => syncBgmWithMute());
    const unsubNarrator = subscribeNarrator((snap) => {
      setBgmDucking(snap.isSpeaking || snap.isLoading);
    });
    return () => {
      unsubMute();
      unsubNarrator();
    };
  }, []);

  const startDailySession = () => {
    const count = PACE_META[activeProfile.pace].questionCount;
    const questions = buildSessionQuestions(activeProfile, {
      mode: 'daily',
      targetWeek: activeProfile.currentWeek,
      count,
    });
    setSession({
      mode: 'daily',
      title: `Vòng ${activeProfile.currentWeek}`,
      week: activeProfile.currentWeek,
      questions,
    });
  };

  const startWeekSession = (week: number) => {
    if (!isWeekUnlocked(activeProfile, week)) return;
    const count = PACE_META[activeProfile.pace].questionCount;
    const questions = buildSessionQuestions(activeProfile, {
      mode: 'week',
      targetWeek: week,
      count,
    });
    setSession({
      mode: 'week',
      title: `Vòng ${week}`,
      week,
      questions,
    });
  };

  const startSubjectSession = (subject: SubjectId, week: number) => {
    if (!isWeekUnlocked(activeProfile, week)) return;
    const questions = buildSessionQuestions(activeProfile, {
      mode: 'subject',
      subject,
      targetWeek: week,
      count: 6,
    });
    setSession({
      mode: 'subject',
      title: `${SUBJECT_META[subject].name} · Vòng ${week}`,
      week,
      subject,
      questions,
    });
  };

  const startReviewSession = () => {
    const count = Math.max(4, Math.min(8, activeProfile.weakQueue.length || 5));
    const questions = buildSessionQuestions(activeProfile, {
      mode: 'review',
      targetWeek: activeProfile.currentWeek,
      count,
    });
    setSession({
      mode: 'review',
      title: 'Ôn lại câu hay nhầm',
      week: activeProfile.currentWeek,
      questions,
    });
  };

  const handleSessionComplete = (
    result: Omit<GameSessionResult, 'newStickers' | 'unlockedNextWeek'>,
    questionSubjects: Array<{ id: string; subject: SubjectId; isCorrect: boolean }>
  ): { newStickers: StickerItem[]; unlockedNextWeek?: number } => {
    const applied = applySessionResult(activeProfile, result, questionSubjects);
    setProfiles((prev) =>
      prev.map((p) => (p.id === activeProfile.id ? applied.updatedProfile : p))
    );
    return {
      newStickers: applied.newStickers,
      unlockedNextWeek: applied.unlockedNextWeek,
    };
  };

  const handlePlayNextWeek = (week: number) => {
    const count = PACE_META[activeProfile.pace].questionCount;
    const questions = buildSessionQuestions(activeProfile, {
      mode: 'week',
      targetWeek: week,
      count,
    });
    setSession({
      mode: 'week',
      title: `Vòng ${week}`,
      week,
      questions,
    });
  };

  const handleSaveProfile = (saved: ChildProfile) => {
    setProfiles((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) {
        return prev.map((p) => (p.id === saved.id ? saved : p));
      }
      return [...prev, saved];
    });
    setActiveId(saved.id);
    setSession(null);
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (next.length === 0) return prev;
      if (activeId === id) setActiveId(next[0].id);
      return next;
    });
  };

  const handleBuyOrEquipAccessory = (item: AccessoryItem) => {
    setProfiles((prev) =>
      prev.map((p) => {
        if (p.id !== activeProfile.id) return p;
        if (p.ownedAccessoryIds.includes(item.id)) {
          return { ...p, equippedAccessoryId: item.id };
        }
        if (p.suns < item.cost) return p;
        return {
          ...p,
          suns: p.suns - item.cost,
          ownedAccessoryIds: [...p.ownedAccessoryIds, item.id],
          equippedAccessoryId: item.id,
        };
      })
    );
  };

  const handleJumpWeek = (week: number) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === activeProfile.id ? { ...p, currentWeek: week } : p))
    );
  };

  const handleToggleUnlockAll = () => {
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === activeProfile.id
          ? { ...p, unlockAllForParent: !p.unlockAllForParent }
          : p
      )
    );
  };

  const handleResetDemo = () => {
    const seeded = createSeededProfiles();
    setProfiles(seeded);
    setActiveId(seeded[0].id);
    setSession(null);
    setActiveView('roadmap');
  };

  const handleReplaySession = () => {
    if (!session) return;
    if (session.mode === 'daily') startDailySession();
    else if (session.mode === 'week' && session.week) startWeekSession(session.week);
    else if (session.mode === 'subject' && session.subject)
      startSubjectSession(session.subject, session.week ?? activeProfile.currentWeek);
    else startReviewSession();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="tablet-shell">
        <Header
          activeView={activeView}
          onChangeView={(view) => {
            stopNarration();
            setSession(null);
            setActiveView(view);
          }}
          activeProfile={activeProfile}
          onOpenProfiles={() => setModalMode('switch')}
          inSession={Boolean(session)}
        />

        <main className="tablet-main">
          {session ? (
            <GameSession
              key={`${session.mode}-${session.title}-${activeProfile.id}`}
              profile={activeProfile}
              session={session}
              onComplete={handleSessionComplete}
              onExit={() => {
                stopNarration();
                setSession(null);
              }}
              onReplay={handleReplaySession}
              onPlayNextWeek={handlePlayNextWeek}
            />
          ) : activeView === 'roadmap' ? (
            <RoadmapView
              profile={activeProfile}
              onStartDaily={startDailySession}
              onStartWeek={startWeekSession}
              onStartSubject={startSubjectSession}
              onOpenCustomize={() => setModalMode('edit')}
            />
          ) : activeView === 'practice' ? (
            <PracticeHub
              profile={activeProfile}
              onStartDaily={startDailySession}
              onStartSubject={startSubjectSession}
              onStartReview={startReviewSession}
            />
          ) : activeView === 'garden' ? (
            <GardenAndStickers
              profile={activeProfile}
              onBuyOrEquipAccessory={handleBuyOrEquipAccessory}
            />
          ) : (
            <ParentAndDesignView
              profile={activeProfile}
              onEditProfile={() => setModalMode('edit')}
              onResetDemo={handleResetDemo}
              onJumpWeek={handleJumpWeek}
              onToggleUnlockAll={handleToggleUnlockAll}
            />
          )}
        </main>

        {modalMode && (
          <ProfileModal
            profiles={profiles}
            activeId={activeProfile.id}
            initialMode={modalMode}
            onSelect={(id) => {
              setActiveId(id);
              setSession(null);
            }}
            onSaveProfile={handleSaveProfile}
            onDeleteProfile={handleDeleteProfile}
            onClose={() => setModalMode(null)}
          />
        )}
      </div>
    </MotionConfig>
  );
}
